const mn = require("mongoose");
const { env } = require("../config/env.ts");

module.exports = {
  async connect() {
    console.info("DB Connecting...");
    await mn.connect(env.MONGO_URL);
    console.log("DB Connected");
  },
};
