/**
 * Centralized error handling middleware
 * Catches all errors and returns consistent JSON response
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  // Log error details in development
  if (process.env.NODE_ENV === "development") {
    console.error("Error:", {
      statusCode,
      message,
      stack: err.stack,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

/**
 * 404 Not Found middleware
 * Handles requests to non-existent routes
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};
