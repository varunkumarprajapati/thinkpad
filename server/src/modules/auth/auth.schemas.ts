import { z } from "zod";

const registerUserBodySchema = z
  .object({
    username: z.string().trim().min(1).toLowerCase(),
    email: z.email().transform((email) => email.toLowerCase()),
    password: z.string().min(3),
  })
  .strict();

const loginBodySchema = z
  .object({
    email: z.email().transform((email) => email.toLowerCase()),
    password: z.string().min(3),
  })
  .strict();

const emailBodySchema = z
  .object({
    email: z.email().transform((email) => email.toLowerCase()),
  })
  .strict();

const resetPasswordBodySchema = z
  .object({
    password: z.string().min(3),
    token: z.string().min(1),
  })
  .strict();

export const registerUserRequestSchema = z.object({
  body: registerUserBodySchema,
});

export const loginRequestSchema = z.object({
  body: loginBodySchema,
});

export const verifyEmailRequestSchema = z.object({
  query: z
    .object({
      token: z.string().min(1),
    })
    .strict(),
});

export const forgotPasswordRequestSchema = z.object({
  body: emailBodySchema,
});

export const resetPasswordRequestSchema = z.object({
  body: resetPasswordBodySchema,
});

export const logoutRequestSchema = z.object({});

export type RegisterUserInput = z.output<typeof registerUserBodySchema>;
export type LoginInput = z.output<typeof loginBodySchema>;
export type ForgotPasswordInput = z.output<typeof emailBodySchema>;
export type ResetPasswordInput = z.output<typeof resetPasswordBodySchema>;
