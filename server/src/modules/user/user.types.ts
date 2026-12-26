import type { HydratedDocument, Model, Types } from "mongoose";
import type { LoginInput } from "../auth/auth.schemas.ts";

export interface UserFields {
  username: string;
  email: string;
  password: string;
  avatar: string;
  isVerified: boolean;
  resetPassword?: {
    token?: string | null;
    expiry?: Date | null;
  } | null;
}

export interface UserMethods {
  generateAuthToken(): Promise<{ token: string; jti: string }>;
  generateVerifyMailToken(): Promise<string>;
}

export interface UserStatics {
  findByCredentials(credentials: LoginInput): Promise<UserDocument>;
}

export type UserDocument = HydratedDocument<UserFields, UserMethods>;
export type UserModel = Model<UserFields, object, UserMethods> & UserStatics;

export interface UpdateUserInput {
  _id: string;
  username?: string | undefined;
  avatar?: string | undefined;
}

export interface PublicUser {
  _id: string;
  username: string;
  email: string;
  avatar: string;
}

export interface AuthenticatedUser {
  _id: string | Types.ObjectId;
  jti: string;
  username?: string;
  email?: string;
  avatar?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
