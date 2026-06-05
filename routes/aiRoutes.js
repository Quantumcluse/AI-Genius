import express from "express";
import {
  getFreeModel,
  getPremiumModel,
  purgeCache,
} from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/roleMiddleware.js";

const router = express.Router();

/**
 * Free AI Model endpoint
 * GET /api/ai/free-model
 * Roles allowed: Admin, Premium_User, Free_User
 */
router.get(
  "/free-model",
  protect,
  restrictTo("Admin", "Premium_User", "Free_User"),
  getFreeModel
);

/**
 * Premium AI Model endpoint
 * POST /api/ai/premium-model
 * Roles allowed: Admin, Premium_User
 */
router.post("/premium-model", protect, restrictTo("Admin", "Premium_User"), getPremiumModel);

/**
 * Purge Cache endpoint
 * DELETE /api/ai/purge-cache
 * Roles allowed: Admin
 */
router.delete("/purge-cache", protect, restrictTo("Admin"), purgeCache);

export default router;
