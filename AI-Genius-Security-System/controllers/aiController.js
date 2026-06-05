import asyncHandler from 'express-async-handler';

// @desc    Access free AI model
// @route   GET /api/ai/free-model
// @access  Private (Admin, Premium_User, Free_User)
export const getFreeModel = asyncHandler(async (req, res) => {
  res.status(200).json({
    message: 'Free AI Model Access Granted',
  });
});

// @desc    Access premium AI model
// @route   POST /api/ai/premium-model
// @access  Private (Admin, Premium_User)
export const postPremiumModel = asyncHandler(async (req, res) => {
  res.status(200).json({
    message: 'Premium AI Model Access Granted',
  });
});

// @desc    Purge AI cache
// @route   DELETE /api/ai/purge-cache
// @access  Private (Admin)
export const purgeCache = asyncHandler(async (req, res) => {
  res.status(200).json({
    message: 'AI Cache Purged Successfully',
  });
});