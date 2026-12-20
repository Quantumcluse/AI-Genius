import express from "express";
import { rateLimit } from "express-rate-limit";
import { createAuthController } from "../controllers/authController.js";

export const createAuthRoutes = (config, tokens) => {
  const { login, refresh, logout } = createAuthController(config, tokens);
  const router = express.Router();

  // Only failed logins count, so normal use is never blocked.
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: config.loginAttempts,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many login attempts. Try again later." },
  });

  router.post("/login", loginLimiter, login);
  router.post("/refresh", refresh);
  router.post("/logout", logout);
  return router;
};
