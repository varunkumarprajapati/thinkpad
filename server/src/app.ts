import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import type { Express } from "express";

import auth from "./middleware/auth.middleware.ts";
import error from "./middleware/error.middleware.ts";

import { authRoute } from "./modules/auth/auth.route.ts";
import noteRoute from "./modules/notes/note.route.ts";
import userRoute from "./modules/user/user.route.ts";

import { corsOptions } from "./config/corsOptions.ts";

import "./modules/email/email.worker.ts";

export function createServer(): Express {
  const app = express();

  app.use(cookieParser());
  app.use(express.json());

  app.use(cors(corsOptions));
  app.options("/{*splat}", cors(corsOptions));

  app.get("/", (_, res) => res.json({ health: true }));
  app.get("/health", (_, res) => res.json({ health: true }));

  app.use("/api/auth", authRoute);
  app.use("/api/users", userRoute);
  app.use("/api/notes", auth, noteRoute);

  app.use((_, res) => res.status(404).json({ message: "No route found" }));
  app.use(error);

  return app;
}
