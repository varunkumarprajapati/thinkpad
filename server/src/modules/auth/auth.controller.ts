import createError from "http-errors";
import type { Request, Response } from "express";
import type { Redis } from "ioredis";
import type { Environment } from "../../types/env.types.ts";
import type { AuthService } from "./auth.service.ts";
import type {
  forgotPasswordRequestSchema,
  loginRequestSchema,
  registerUserRequestSchema,
  resetPasswordRequestSchema,
  verifyEmailRequestSchema,
} from "./auth.schemas.ts";
import type { ValidatedRequestLocals } from "../../middleware/validate-request.ts";

export class AuthController {
  private readonly authService: AuthService;
  private readonly redis: Pick<Redis, "del">;
  private readonly config: Pick<
    Environment,
    "NODE_ENV" | "ACCESS_TOKEN_EXPIRES_IN"
  >;

  constructor(
    authService: AuthService,
    redis: Pick<Redis, "del">,
    config: Pick<Environment, "NODE_ENV" | "ACCESS_TOKEN_EXPIRES_IN">,
  ) {
    this.authService = authService;
    this.redis = redis;
    this.config = config;
  }

  registerUser = async (
    _req: Request,
    res: Response<unknown, ValidatedRequestLocals<
      typeof registerUserRequestSchema
    >>,
  ): Promise<void> => {
    await this.authService.registerUser(
      res.locals.validatedRequest.body,
    );
    res.status(201).json({ message: "Account created Successfully" });
  };

  login = async (
    _req: Request,
    res: Response<unknown, ValidatedRequestLocals<typeof loginRequestSchema>>,
  ): Promise<void> => {
    const { token } = await this.authService.login(
      res.locals.validatedRequest.body,
    );
    const isProd = this.config.NODE_ENV === "production";

    res.cookie("access_token", token, {
      httpOnly: true,
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
      maxAge: this.config.ACCESS_TOKEN_EXPIRES_IN,
    });
    res.json();
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    const user = req.user;
    if (!user) throw createError.Unauthorized("No Access Token Provided");

    const isProd = this.config.NODE_ENV === "production";
    res.clearCookie("access_token", {
      httpOnly: true,
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
    });
    await this.redis.del(`sessions:access:${user._id}:${user.jti}`);
    res.status(204).json();
  };

  verifyEmail = async (
    _req: Request,
    res: Response<unknown, ValidatedRequestLocals<
      typeof verifyEmailRequestSchema
    >>,
  ): Promise<void> => {
    await this.authService.verifyEmail(
      res.locals.validatedRequest.query.token,
    );
    res.status(204).json();
  };

  forgotPassword = async (
    _req: Request,
    res: Response<unknown, ValidatedRequestLocals<
      typeof forgotPasswordRequestSchema
    >>,
  ): Promise<void> => {
    await this.authService.forgotPassword(
      res.locals.validatedRequest.body,
    );
    res.status(204).json();
  };

  resetPassword = async (
    _req: Request,
    res: Response<unknown, ValidatedRequestLocals<
      typeof resetPasswordRequestSchema
    >>,
  ): Promise<void> => {
    await this.authService.resetPassword(
      res.locals.validatedRequest.body,
    );
    res.status(204).json();
  };
}
