import jwt from "jsonwebtoken";

/**
 * Generate access token with 15 minute expiration
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @param {string} role - User role
 * @returns {string} Access token
 */
export const generateAccessToken = (userId, email, role) => {
  const payload = {
    id: userId,
    email,
    role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m",
  });

  return token;
};

/**
 * Generate refresh token with 7 day expiration
 * @param {string} userId - User ID
 * @param {string} email - User email
 * @param {string} role - User role
 * @returns {string} Refresh token
 */
export const generateRefreshToken = (userId, email, role) => {
  const payload = {
    id: userId,
    email,
    role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d",
  });

  return token;
};

/**
 * Verify JWT token
 * @param {string} token - Token to verify
 * @returns {object} Decoded token payload
 * @throws {Error} If token is invalid or expired
 */
export const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    throw new Error(`Token verification failed: ${error.message}`);
  }
};
