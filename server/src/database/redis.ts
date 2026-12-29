import { Redis } from "ioredis";
import { env } from "../config/env.ts";

export const redisConfig = {
  password: env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
  lazyConnect: true,
};

export const redis = new Redis(env.REDIS_URL, redisConfig);

redis.on("connect", () => console.log("Redis connected successfully"));
redis.on("error", (error) => console.log(`Redis Error: ${error}`));
