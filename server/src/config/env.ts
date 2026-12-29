import { config as loadDotenv } from "dotenv";
import * as z from "zod";

const nodeEnvironment = z
  .enum(["development", "production", "test"])
  .catch("development")
  .parse(process.env.NODE_ENV);

loadDotenv({ path: `.env.${nodeEnvironment}` });

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(8080),

  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  REDIS_PASSWORD: z.string({ error: "Redis password is required" }),

  SECRET_KEY: z.string().min(1),
  ACCESS_TOKEN_EXPIRES_IN: z.coerce.number().int().positive(),
  CLIENT_URL: z.string().min(1),

  EMAIL_PROVIDER: z.enum(["gmail", "ethereal"]).default("gmail"),
  EMAIL_HOST: z.string().min(1).default("smtp.gmail.com"),
  EMAIL_PORT: z.coerce.number().int().positive().default(587),
  EMAIL_SECURE: z.stringbool().default(false),
  EMAIL_USER: z.email(),
  EMAIL_PASS: z.string().min(1),
});

const result = envSchema.safeParse({
  ...process.env,
  NODE_ENV: nodeEnvironment,
});

if (!result.success) {
  console.error("\nENVIRONMENT CONFIGURATION ERROR\n");
  console.error(z.prettifyError(result.error));

  console.error(
    `\nPlease check your .env.${nodeEnvironment} file and restart the server.\n`,
  );

  throw new Error("Server startup aborted: Invalid environment configuration.");
}

export const env = result.data;

console.log("Environment variables loaded successfully.");
