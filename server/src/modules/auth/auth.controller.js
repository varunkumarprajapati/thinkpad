const { redis } = require("../../database/redis");
const { env } = require("../../config/env.ts");
const {
  registerUser,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
} = require("./auth.service");

exports.registerUser = async (req, res) => {
  await registerUser(req.body);
  return res.status(201).json({ message: "Account created Successfully" });
};

exports.login = async (req, res) => {
  const { token } = await login(req.body);
  const isProd = env.NODE_ENV === "production";
  const tokenOption = {
    httpOnly: true,
    sameSite: isProd ? "None" : "Lax",
    secure: isProd,
    maxAge: env.ACCESS_TOKEN_EXPIRES_IN,
  };

  res.cookie("access_token", token, tokenOption);
  return res.json();
};

exports.logout = async (req, res) => {
  const isProd = env.NODE_ENV === "production";
  const tokenOption = {
    httpOnly: true,
    sameSite: isProd ? "None" : "Lax",
    secure: isProd,
  };
  res.clearCookie("access_token", tokenOption);
  redis.del(`sessions:access:${req.user._id}:${req.user.jti}`);
  return res.status(204).json();
};

exports.verifyEmail = async (req, res) => {
  await verifyEmail(req.query.token);
  return res.status(204).json();
};

exports.forgotPassword = async (req, res) => {
  await forgotPassword(req.body);
  res.status(204).json();
};

exports.resetPassword = async (req, res) => {
  await resetPassword(req.body);
  res.status(204).json();
};
