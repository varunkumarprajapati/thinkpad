import "dotenv/config";
import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGO_URL: z.url(),
  REDIS_URL: z.url(),
  SECRET_KEY: z.string().min(1),
  ACCESS_TOKEN_EXPIRES_IN: z.coerce.number().int().positive(),
  FRONTEND_DOMAIN: z.string().min(1),
  EMAIL_ID: z.email(),
  EMAIL_PASSWORD: z.string().min(1),
});

const processEnvironment = (
  globalThis as typeof globalThis & {
    process: { env: Record<string, string | undefined> };
  }
).process.env;

const result = envSchema.safeParse(processEnvironment);

if (!result.success) {
  console.error("\nENVIRONMENT CONFIGURATION ERROR\n");
  console.error(z.prettifyError(result.error));
  console.error("\nPlease check your .env file and restart the server.\n");

  throw new Error("Server startup aborted: Invalid environment configuration.");
}

export const env = result.data;

console.log("Environment variables loaded successfully.");
