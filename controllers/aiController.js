import asyncHandler from "express-async-handler";

/**
 * Free AI Model - Accessible to all authenticated users
 * GET /api/ai/free-model
 * Roles allowed: Admin, Premium_User, Free_User
 */
export const getFreeModel = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Free AI Model Access Granted",
    data: {
      model: "gpt-3.5-turbo",
      tier: "free",
      maxTokens: 1000,
      requestsPerMinute: 3,
    },
  });
});

/**
 * Premium AI Model - Accessible only to Admin and Premium users
 * POST /api/ai/premium-model
 * Roles allowed: Admin, Premium_User
 */
export const getPremiumModel = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Premium AI Model Access Granted",
    data: {
      model: "gpt-4",
      tier: "premium",
      maxTokens: 8000,
      requestsPerMinute: 60,
      advancedFeatures: [
        "image_generation",
        "code_analysis",
        "advanced_reasoning",
      ],
    },
  });
});

/**
 * Purge AI Cache - Accessible only to Admin
 * DELETE /api/ai/purge-cache
 * Roles allowed: Admin
 */
export const purgeCache = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "AI Cache Purged Successfully",
    data: {
      cacheSize: "2.5GB",
      itemsCleared: 15234,
      timestamp: new Date().toISOString(),
    },
  });
});
