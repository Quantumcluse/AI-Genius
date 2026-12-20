import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { createAiRoutes } from "./routes/aiRoutes.js";
import { createAuthRoutes } from "./routes/authRoutes.js";
import { createTokenService } from "./utils/tokenUtils.js";

/** Builds the API without starting it, so tests can use it directly. */
export const createApp = (config) => {
  const tokens = createTokenService(config);
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins, credentials: true }));
  app.use(express.json({ limit: "10kb" }));
  app.use(cookieParser());

  app.get("/health", (req, res) => res.json({ success: true, message: "Server is running" }));
  app.use("/api/auth", createAuthRoutes(config, tokens));
  app.use("/api/ai", createAiRoutes(tokens));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};
