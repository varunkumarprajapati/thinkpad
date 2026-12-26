import bcrypt from "bcryptjs";
import createHttpError from "http-errors";
import jwt from "jsonwebtoken";
import { Schema, model } from "mongoose";
import { v4 as uuid4 } from "uuid";
import { env } from "../../config/env.ts";
import type {
  UserFields,
  UserMethods,
  UserModel,
  UserDocument,
  UserStatics,
} from "./user.types.ts";
import type { LoginInput } from "../auth/auth.schemas.ts";

const userSchema = new Schema<
  UserFields,
  UserModel,
  UserMethods,
  object,
  object,
  UserStatics
>(
  {
    username: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      required: true,
    },
    password: {
      type: String,
      trim: true,
      required: true,
    },
    avatar: {
      type: String,
      default: "none",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    resetPassword: {
      token: String,
      expiry: Date,
    },
  },
  { timestamps: true },
);

userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.__v;
  return user;
};

userSchema.methods.generateAuthToken = async function () {
  const jti = uuid4();
  const token = jwt.sign(
    { sub: this._id.toString(), jti },
    env.SECRET_KEY,
  );
  return { token, jti };
};

userSchema.methods.generateVerifyMailToken = async function () {
  return jwt.sign({ _id: this._id.toString() }, env.SECRET_KEY);
};

userSchema.statics.findByCredentials = async function (
  this: UserModel,
  { email, password }: LoginInput,
): Promise<UserDocument> {
  const user = await this.findOne({ email });
  if (!user || !user.isVerified) {
    throw createHttpError.Unauthorized("Email & password are invalid.");
  }

  const isEqual = await bcrypt.compare(password, user.password);
  if (!isEqual) {
    throw createHttpError.Unauthorized("Email & password are invalid.");
  }

  return user;
};

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 8);
  }
});

userSchema.pre("updateOne", async function () {
  const update = this.getUpdate();
  if (
    update &&
    "password" in update &&
    typeof update.password === "string"
  ) {
    update.password = await bcrypt.hash(update.password, 8);
    this.setUpdate(update);
  }
});

const User = model<UserFields, UserModel>("User", userSchema);

export default User;
