import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken } from '../utils/tokenUtils.js';
import jwt from 'jsonwebtoken';

// @desc    Auth user & get tokens
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    // Generate tokens
    const accessToken = generateAccessToken(user._id, user.email, user.role);
    const refreshToken = generateRefreshToken(user._id, user.email, user.role);

    // Save refresh token to user array (whitelist)
    user.refreshTokens.push(refreshToken);
    await user.save();

    // Send refresh token as HTTP-only secure cookie
    res.cookie('jwt', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      success: true,
      accessToken,
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
export const refresh = asyncHandler(async (req, res) => {
  const cookies = req.cookies;

  if (!cookies?.jwt) {
    res.status(401);
    throw new Error('Unauthorized - No refresh token');
  }

  const refreshToken = cookies.jwt;

  // Verify JWT
  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

  // Check if token exists in user record
  const user = await User.findById(decoded.id);

  if (!user || (!user.refreshTokens && !user.refreshTokens.includes(refreshToken))) {
    res.status(403);
    throw new Error('Forbidden - Invalid refresh token');
  }

  // Generate new access token
  const newAccessToken = generateAccessToken(user._id, user.email, user.role);

  res.json({
    success: true,
    accessToken: newAccessToken,
  });
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
export const logout = asyncHandler(async (req, res) => {
  const cookies = req.cookies;

  if (!cookies?.jwt) {
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  }

  const refreshToken = cookies.jwt;

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (user) {
      // Remove token from database
      user.refreshTokens = user.refreshTokens.filter((rt) => rt !== refreshToken);
      await user.save();
    }
  } catch (error) {
    // Even if token is expired, we should clear the cookie
  }

  // Clear cookie
  res.clearCookie('jwt', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' });
  
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});