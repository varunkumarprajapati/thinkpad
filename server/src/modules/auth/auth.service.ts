import { createHash, randomBytes } from "node:crypto";
import createError from "http-errors";
import { EXPIRY } from "./auth.constants.ts";
import type { Redis } from "ioredis";
import type {
  AuthUserRepository,
  LoginInput,
  RegisterUserInput,
  ResetPasswordInput,
} from "./auth.types.ts";
import { MAIL_JOBS } from "../email/email.constants.ts";
import type { AddEmailToQueue } from "../email/email.types.ts";

export class AuthService {
  private readonly redis: Pick<Redis, "set" | "getdel">;
  private readonly userRepository: AuthUserRepository;
  private readonly addEmailToQueue: AddEmailToQueue;
  private readonly accessTokenExpiresIn: number;

  constructor(
    redis: Pick<Redis, "set" | "getdel">,
    userRepository: AuthUserRepository,
    addEmailToQueue: AddEmailToQueue,
    accessTokenExpiresIn: number,
  ) {
    this.redis = redis;
    this.userRepository = userRepository;
    this.addEmailToQueue = addEmailToQueue;
    this.accessTokenExpiresIn = accessTokenExpiresIn;
  }

  async registerUser({ username, email, password }: RegisterUserInput) {
    const { userRepository, redis, addEmailToQueue } = this;
    let user = await userRepository.findOne({ email });

    if (user?.isVerified) throw createError.Conflict("Email already in use.");

    const { token, hashedToken } = this.generateVerificationToken();

    if (user) {
      Object.assign(user, { username, email, password });
      await user.save();
    } else {
      user = await userRepository.create({ username, email, password });
    }

    await redis.set(
      `auth:verify:${hashedToken}`,
      user._id.toString(),
      "EX",
      EXPIRY.VERIFICATION_LINK_EXPIRE_IN,
    );

    await addEmailToQueue(MAIL_JOBS.AUTH_EMAIL_VERIFICATION, {
      to: user.email,
      token,
      username: user.username,
    });
  }

  async login({ email, password }: LoginInput) {
    const { userRepository, redis, accessTokenExpiresIn } = this;
    const user = await userRepository.findByCredentials({ email, password });
    const { token, jti } = await user.generateAuthToken();

    await redis.set(
      `sessions:access:${user._id}:${jti}`,
      "active",
      "EX",
      accessTokenExpiresIn,
    );

    return { user, token };
  }

  async verifyEmail(token: string) {
    const { redis, userRepository, addEmailToQueue } = this;
    const hashedToken = createHash("sha256").update(token).digest("hex");
    const userId = await redis.getdel(`auth:verify:${hashedToken}`);

    if (!userId) throw createError.Unauthorized("Token is invalid or expired");

    const user = await userRepository.findById(userId);
    if (!user) throw createError.NotFound("User not found");

    user.isVerified = true;
    await user.save();

    await addEmailToQueue(MAIL_JOBS.AUTH_WELCOME, {
      to: user.email,
      username: user.username,
    });
  }

  generateVerificationToken() {
    const token = randomBytes(32).toString("hex");
    const hashedToken = createHash("sha256").update(token).digest("hex");
    return { token, hashedToken };
  }

  async forgotPassword({ email }: { email: string }) {
    const { userRepository, redis, addEmailToQueue } = this;
    const user = await userRepository.findOne({ email });
    if (!user) throw createError.NotFound("User not found with given email");

    const { token, hashedToken } = this.generateVerificationToken();

    await redis.set(
      `auth:forget:${hashedToken}`,
      user._id.toString(),
      "EX",
      EXPIRY.FORGOT_PASSWORD_LINK_EXPIRE_IN,
    );

    addEmailToQueue(MAIL_JOBS.AUTH_FORGOT_PASSWORD, {
      to: email,
      token,
      username: user.username,
    });
  }

  async resetPassword({ password, token }: ResetPasswordInput) {
    const { redis, userRepository } = this;
    const hashedToken = createHash("sha256").update(token).digest("hex");
    const userId = await redis.getdel(`auth:forget:${hashedToken}`);

    if (!userId) throw createError.Unauthorized("Token expired or invalid");

    const user = await userRepository.findById(userId);
    if (!user) throw createError.NotFound("User not found");

    user.password = password;
    await user.save();
  }
}
