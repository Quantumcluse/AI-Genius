import express from "express";
import { login, refresh, logout } from "../controllers/authController.js";

const router = express.Router();

/**
 * Login endpoint
 * POST /api/auth/login
 * Body: { email, password }
 * Returns: { success, accessToken }
 */
router.post("/login", login);

/**
 * Refresh access token endpoint
 * POST /api/auth/refresh
 * Cookie: refreshToken
 * Returns: { success, accessToken }
 */
router.post("/refresh", refresh);

/**
 * Logout endpoint
 * POST /api/auth/logout
 * Cookie: refreshToken
 * Returns: { success, message }
 */
router.post("/logout", logout);

export default router;
