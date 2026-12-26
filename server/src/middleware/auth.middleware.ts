import { redis } from "../database/redis.ts";
import { env } from "../config/env.ts";
import User from "../modules/user/user.model.ts";
import createHttpError from "http-errors";
import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";

async function auth(req: Request, res: Response, next: NextFunction) {
  let accessToken = req.cookies.access_token;
  if (!accessToken) throw createHttpError(401, "No Access Token Provided");

  const payload = jwt.verify(accessToken, env.SECRET_KEY);
  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    typeof payload.jti !== "string"
  ) {
    throw createHttpError.Unauthorized("Invalid Access Token");
  }

  const { sub, jti } = payload;

  const isActive = await redis.get(`sessions:access:${sub}:${jti}`);
  if (!isActive) throw createHttpError(401, "Session Expired");

  const key = `user:${sub}`;
  const cache = await redis.get(key);
  if (cache) {
    const cachedUser = JSON.parse(cache);
    req.user = { _id: cachedUser._id, jti };
  } else {
    const user = await User.findById(sub)
      .select("-password -isVerified")
      .lean();
    if (!user) throw createHttpError.Unauthorized("User no longer exists");

    await redis
      .multi()
      .set(key, JSON.stringify(user))
      .expire(key, 86400)
      .exec();
    req.user = { _id: user._id.toString(), jti };
  }

  next();
}

export default auth;
