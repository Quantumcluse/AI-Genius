import jwt from 'jsonwebtoken';

// Generate Access Token (short-lived)
export const generateAccessToken = (id, email, role) => {
  return jwt.sign({ id, email, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES,
  });
};

// Generate Refresh Token (long-lived)
export const generateRefreshToken = (id, email, role) => {
  return jwt.sign({ id, email, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES,
  });
};