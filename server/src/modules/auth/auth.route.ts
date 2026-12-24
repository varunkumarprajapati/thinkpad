import express from "express";
import auth from "../../middleware/auth.middleware.ts";
import { redis } from "../../database/redis.ts";
import User from "../../models/user.model.js";
import { env } from "../../config/env.ts";
import { AuthController } from "./auth.controller.ts";
import { addEmailToQueue } from "../email/email.queue.ts";
import { AuthService } from "./auth.service.ts";
import type { AuthUserRepository } from "./auth.types.ts";
import { validateRequest } from "../../middleware/validate-request.ts";
import {
  forgotPasswordRequestSchema,
  loginRequestSchema,
  logoutRequestSchema,
  registerUserRequestSchema,
  resetPasswordRequestSchema,
  verifyEmailRequestSchema,
} from "./auth.schemas.ts";

const router = express.Router();
// The legacy JS model's custom static is not included in its inferred Mongoose type.
const userRepository = User as unknown as AuthUserRepository;

const authService = new AuthService(
  redis,
  userRepository,
  addEmailToQueue,
  env.ACCESS_TOKEN_EXPIRES_IN,
);
const authController = new AuthController(authService, redis, env);

router.post(
  "/",
  validateRequest(registerUserRequestSchema),
  authController.registerUser,
);
router.post(
  "/login",
  validateRequest(loginRequestSchema),
  authController.login,
);
router.get(
  "/verify-email",
  validateRequest(verifyEmailRequestSchema),
  authController.verifyEmail,
);
router.post(
  "/forgot-password",
  validateRequest(forgotPasswordRequestSchema),
  authController.forgotPassword,
);
router.post(
  "/reset-password",
  validateRequest(resetPasswordRequestSchema),
  authController.resetPassword,
);

router.use(auth);
router.get(
  "/logout",
  validateRequest(logoutRequestSchema),
  authController.logout,
);

export const authRoute = router;
