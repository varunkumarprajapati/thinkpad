import createHttpError from "http-errors";
import type { Redis } from "ioredis";
import type User from "./user.model.ts";
import type { UpdateUserInput } from "./user.types.ts";
import type { PublicUser } from "./user.types.ts";

function isPublicUser(value: unknown): value is PublicUser {
  if (typeof value !== "object" || value === null) return false;

  const user = value as Record<string, unknown>;
  return (
    typeof user._id === "string" &&
    typeof user.username === "string" &&
    typeof user.email === "string" &&
    typeof user.avatar === "string"
  );
}

export class UserService {
  private readonly userModel: typeof User;
  private readonly redis: Redis;

  constructor(
    userModel: typeof User,
    redis: Redis,
  ) {
    this.userModel = userModel;
    this.redis = redis;
  }

  async getUserById(id: string) {
    const key = `user:${id}`;
    const cachedUser = await this.redis.get(key);

    if (cachedUser) {
      const parsedUser: unknown = JSON.parse(cachedUser);
      if (isPublicUser(parsedUser)) {
        return {
          _id: parsedUser._id,
          username: parsedUser.username,
          email: parsedUser.email,
          avatar: parsedUser.avatar,
        };
      }

      await this.redis.del(key);
    }

    const user = await this.userModel.findById(id);
    if (!user) throw createHttpError.NotFound("User not found");

    const publicUser = {
      _id: user._id.toString(),
      username: user.username,
      email: user.email,
      avatar: user.avatar,
    };

    await this.redis.set(key, JSON.stringify(publicUser), "EX", 86400);
    return publicUser;
  }

  async updateUser({ _id, ...updates }: UpdateUserInput): Promise<void> {
    const user = await this.userModel.findByIdAndUpdate(_id, updates, {
      returnDocument: "after",
    });
    if (!user) throw createHttpError.NotFound("User not found");

    await this.redis.del(`user:${_id}`);
  }

  async deleteUser(id: string): Promise<void> {
    const result = await this.userModel.deleteOne({ _id: id });
    const deletedCount =
      typeof result === "object" &&
      result !== null &&
      "deletedCount" in result &&
      typeof result.deletedCount === "number"
        ? result.deletedCount
        : undefined;

    if (deletedCount === 0) throw createHttpError.NotFound("User not found");

    await this.redis.del(`user:${id}`);
  }

  findUser({ email }: { email: string }) {
    return this.userModel.findOne({ email });
  }
}
