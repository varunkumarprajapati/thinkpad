import type { MailJobPayloads } from "../email";

export type {
  ForgotPasswordInput,
  LoginInput,
  RegisterUserInput,
  ResetPasswordInput,
} from "./auth.schemas.ts";

import type {
  LoginInput,
  RegisterUserInput,
} from "./auth.schemas.ts";

export interface AuthUser {
  _id: { toString(): string };
  email: string;
  username: string;
  password: string;
  isVerified: boolean;
  save(): Promise<unknown>;
  generateAuthToken(): Promise<{ token: string; jti: string }>;
}

export interface AuthUserRepository {
  findOne(query: { email: string }): Promise<AuthUser | null>;
  findByCredentials(credentials: LoginInput): Promise<AuthUser>;
  findById(id: string): Promise<AuthUser | null>;
  create(input: RegisterUserInput): Promise<AuthUser>;
}

export interface AuthEmailData {
  to: string;
  username: string;
  token?: string;
}

export interface AuthenticatedUser {
  _id: string | { toString(): string };
  jti: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
