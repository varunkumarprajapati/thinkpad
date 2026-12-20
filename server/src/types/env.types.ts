import type { z } from "zod";
import type { envSchema } from "../config/env.ts";

export type Environment = z.infer<typeof envSchema>;
