import { createHash, randomBytes } from "node:crypto";
import createError from "http-errors";
import { EXPIRY } from "./auth.constants.ts";
import type Redis from "ioredis";
import type User from "../user/user.model.ts";
import type {
  LoginInput,
  RegisterUserInput,
  ResetPasswordInput,
} from "./auth.types.ts";
import { MAIL_JOBS } from "../email/email.constants.ts";
import type { AddEmailToQueue } from "../email/email.types.ts";

export class AuthService {
  private readonly redis: Redis;
  private readonly userModel: typeof User;
  private readonly addEmailToQueue: AddEmailToQueue;
  private readonly accessTokenExpiresIn: number;

  constructor(
    redis: Redis,
    userModel: typeof User,
    addEmailToQueue: AddEmailToQueue,
    accessTokenExpiresIn: number,
  ) {
    this.redis = redis;
    this.userModel = userModel;
    this.addEmailToQueue = addEmailToQueue;
    this.accessTokenExpiresIn = accessTokenExpiresIn;
  }

  async registerUser({ username, email, password }: RegisterUserInput) {
    let user = await this.userModel.findOne({ email });

    if (user?.isVerified) throw createError.Conflict("Email already in use.");

    const { token, hashedToken } = this.generateVerificationToken();

    if (user) {
      Object.assign(user, { username, email, password });
      await user.save();
    } else {
      user = await this.userModel.create({ username, email, password });
    }

    await this.redis.set(
      `auth:verify:${hashedToken}`,
      user._id.toString(),
      "EX",
      EXPIRY.VERIFICATION_LINK_EXPIRE_IN,
    );

    await this.addEmailToQueue(MAIL_JOBS.AUTH_EMAIL_VERIFICATION, {
      to: user.email,
      token,
      username: user.username,
    });
  }

  async login({ email, password }: LoginInput) {
    const user = await this.userModel.findByCredentials({ email, password });
    const { token, jti } = await user.generateAuthToken();

    await this.redis.set(
      `sessions:access:${user._id}:${jti}`,
      "active",
      "EX",
      this.accessTokenExpiresIn,
    );

    return { user, token };
  }

  async verifyEmail(token: string) {
    const hashedToken = createHash("sha256").update(token).digest("hex");
    const userId = await this.redis.getdel(`auth:verify:${hashedToken}`);

    if (!userId) throw createError.Unauthorized("Token is invalid or expired");

    const user = await this.userModel.findById(userId);
    if (!user) throw createError.NotFound("User not found");

    user.isVerified = true;
    await user.save();

    await this.addEmailToQueue(MAIL_JOBS.AUTH_WELCOME, {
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
    const user = await this.userModel.findOne({ email });
    if (!user) throw createError.NotFound("User not found with given email");

    const { token, hashedToken } = this.generateVerificationToken();

    await this.redis.set(
      `auth:forget:${hashedToken}`,
      user._id.toString(),
      "EX",
      EXPIRY.FORGOT_PASSWORD_LINK_EXPIRE_IN,
    );

    await this.addEmailToQueue(MAIL_JOBS.AUTH_FORGOT_PASSWORD, {
      to: email,
      token,
      username: user.username,
    });
  }

  async resetPassword({ password, token }: ResetPasswordInput) {
    const hashedToken = createHash("sha256").update(token).digest("hex");
    const userId = await this.redis.getdel(`auth:forget:${hashedToken}`);

    if (!userId) throw createError.Unauthorized("Token expired or invalid");

    const user = await this.userModel.findById(userId);
    if (!user) throw createError.NotFound("User not found");

    user.password = password;
    await user.save();
  }
}
