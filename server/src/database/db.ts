import mongoose from "mongoose";
import { env } from "../config/env.ts";

export const connectDatabase = async (): Promise<void> => {
  console.info("DB Connecting...");
  await mongoose.connect(env.DATABASE_URL);
  console.log("DB Connected");
};
