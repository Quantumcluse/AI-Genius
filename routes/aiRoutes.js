import express from "express";
import { getFreeModel, getPremiumModel, purgeCache } from "../controllers/aiController.js";
import { createProtect } from "../middleware/authMiddleware.js";
import { restrictTo } from "../middleware/roleMiddleware.js";

export const createAiRoutes = (tokens) => {
  const router = express.Router();
  router.use(createProtect(tokens));

  router.get("/free-model", restrictTo("Admin", "Premium_User", "Free_User"), getFreeModel);
  router.post("/premium-model", restrictTo("Admin", "Premium_User"), getPremiumModel);
  router.delete("/purge-cache", restrictTo("Admin"), purgeCache);
  return router;
};
