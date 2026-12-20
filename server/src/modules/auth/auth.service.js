const crypto = require("crypto");
const { Conflict, Unauthorized, NotFound } = require("http-errors");

const { redis } = require("../../database/redis");
const { env } = require("../../config/env.ts");
const User = require("../../models/user.model");

const { addEmailToQueue } = require("./auth.queue");
const { MAIL_JOBS, EXPIRY } = require("./auth.constants");

exports.registerUser = async ({ username, email, password }) => {
  let user = await User.findOne({
    email,
  });

  if (user && user.isVerified) throw new Conflict("Email already in use.");

  const { token, hashedToken } = this.generateVerificationToken();

  if (user) {
    Object.assign(user, { username, email, password });
    await user.save();
  } else {
    user = await User.create({
      username,
      email,
      password,
    });
  }

  await redis.set(
    `auth:verify:${hashedToken}`,
    user._id.toString(),
    "EX",
    EXPIRY.VERIFICATION_LINK_EXPIRE_IN,
  );

  await addEmailToQueue(MAIL_JOBS.VERIFICATION_EMAIL, {
    to: user.email,
    token,
    username: user.username,
  });
};

exports.login = async ({ email, password }) => {
  const user = await User.findByCredentials({ email, password });
  const { token, jti } = await user.generateAuthToken();

  await redis.set(
    `sessions:access:${user._id}:${jti}`,
    "active",
    "EX",
    env.ACCESS_TOKEN_EXPIRES_IN,
  );

  return { user, token };
};

exports.verifyEmail = async (token) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const userId = await redis.getdel(`auth:verify:${hashedToken}`);

  if (!userId) throw new Unauthorized("Token is invalid or expired");

  const user = await User.findById(userId);

  user.isVerified = true;
  await user.save();

  await addEmailToQueue(MAIL_JOBS.WELCOME_EMAIL, {
    to: user.email,
    username: user.username,
  });
};

exports.generateVerificationToken = () => {
  const token = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  return { token, hashedToken };
};

exports.forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user) throw new NotFound("User not found with given email");

  const { token, hashedToken } = this.generateVerificationToken();

  await redis.set(
    `auth:forget:${hashedToken}`,
    user._id.toString(),
    "EX",
    EXPIRY.FORGOT_PASSWORD_LINK_EXPIRE_IN,
  );

  await addEmailToQueue(MAIL_JOBS.FORGOT_PASSWORD_EMAIL, {
    to: email,
    token,
    username: user.username,
  });
};

exports.resetPassword = async ({ password, token }) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const userId = await redis.getdel(`auth:forget:${hashedToken}`);
  if (!userId) throw new Unauthorized("Token expired or invalid");

  const user = await User.findById(userId);
  user.password = password;
  await user.save();
};
