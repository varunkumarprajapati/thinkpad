import type { CorsOptions } from "cors";

const allowedOrigins: string[] = [
  "http://localhost:3000",
  "https://varun-thinkpad.vercel.app",
];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error("Block by CORS:" + origin));
  },
  credentials: true,
};
