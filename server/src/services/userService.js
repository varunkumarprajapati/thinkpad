const { redis } = require("../database/redis.ts");
const User = require("../models/user.model");

class UserService {
  async getUserById(id) {
    const key = `user:${id}`;

    const cachedUser = await redis.get(key);

    if (cachedUser && Object.keys(JSON.parse(cachedUser)).length > 0) {
      return JSON.parse(cachedUser);
    }

    const user = await User.findById(id)
      .select("-password -isVerified -__v")
      .lean();

    if (user) {
      const redisData = { ...user, _id: user._id.toString() };
      await redis
        .multi()
        .del(key)
        .set(key, JSON.stringify(redisData))
        .expire(key, 86400)
        .exec();
    }

    return user;
  }
  async updateUser({ _id, ...data }) {
    const user = await User.findByIdAndUpdate(_id, data, { new: true }).lean();
    const key = `user:${_id}`;
    await redis
      .multi()
      .del(key)
      .set(key, JSON.stringify(user))
      .expire(key, 86400)
      .exec();
  }

  deleteUser = async (_id) => {
    await User.deleteOne({ _id });
  };

  findUser = async ({ email }) => {
    const user = await User.findOne({ email });
    return user;
  };
}

module.exports = new UserService();
