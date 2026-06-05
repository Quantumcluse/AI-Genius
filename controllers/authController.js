import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import { generateAccessToken, generateRefreshToken, verifyToken } from "../utils/tokenUtils.js";

/**
 * Login user and generate tokens
 * POST /api/auth/login
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate email and password
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please provide an email and password",
    });
  }

  // Find user and include password field (normally excluded)
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  // Check if password matches
  const isPasswordCorrect = await user.matchPassword(password);

  if (!isPasswordCorrect) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }

  // Generate tokens
  const accessToken = generateAccessToken(user._id, user.email, user.role);
  const refreshToken = generateRefreshToken(user._id, user.email, user.role);

  // Store refresh token in database
  user.addRefreshToken(refreshToken);
  await user.save();

  // Set refresh token in httpOnly cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.status(200).json({
    success: true,
    accessToken,
  });
});

/**
 * Refresh access token using refresh token from cookie
 * POST /api/auth/refresh
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  // Check if refresh token exists
  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "No refresh token provided",
    });
  }

  try {
    // Verify refresh token
    const decoded = verifyToken(refreshToken);

    // Find user
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if refresh token exists in user's token array
    if (!user.hasRefreshToken(refreshToken)) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is not valid",
      });
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(
      user._id,
      user.email,
      user.role
    );

    return res.status(200).json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Refresh token is not valid",
    });
  }
});

/**
 * Logout user and remove refresh token
 * POST /api/auth/logout
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (refreshToken) {
    // Find user and remove refresh token from database
    const decoded = verifyToken(refreshToken);
    const user = await User.findById(decoded.id);

    if (user) {
      user.removeRefreshToken(refreshToken);
      await user.save();
    }
  }

  // Clear cookie
  res.clearCookie("refreshToken");

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});
