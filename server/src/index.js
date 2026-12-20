require("express-async-errors");

const { env } = require("./config/env.ts");
const db = require("./database/db");

const app = require("./app");

async function main() {
  await db.connect();
  app.listen(env.PORT);
}

if (require.main == module) main();
else process.exit(1);
