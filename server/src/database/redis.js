const { Redis } = require("ioredis");
const { env } = require("../config/env.ts");

const redisConfig = {
  maxRetriesPerRequest: null,
  lazyConnect: true,
};

const redis = new Redis(env.REDIS_URL, redisConfig);

redis.on("connect", () => console.log("Redis connected successfully"));
redis.on("error", (e) => console.log(`Redis Error: ${e}`));

module.exports = { redis, redisConfig };
