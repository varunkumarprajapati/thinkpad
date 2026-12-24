import { createServer } from "./app.ts";
import { env } from "./config/env.ts";
import { connectDatabase } from "./database/db.ts";

async function main() {
  const app = createServer();

  app.listen(env.PORT, async () => {
    await connectDatabase();
  });
}

void main().catch((error: unknown) => {
  console.error("Server failed to start", error);
  process.exitCode = 1;
});
