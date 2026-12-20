/** Turns every error into a JSON response. */
export const errorHandler = (err, req, res, _next) => {
  const status = err.statusCode ?? err.status ?? 500;
  if (status >= 500) console.error(err);

  // Messages of unexpected errors can contain internal details.
  const message = status >= 500 ? "Internal Server Error" : err.message;
  return res.status(status).json({ success: false, message });
};

export const notFoundHandler = (req, res) =>
  res.status(404).json({ success: false, message: `Not Found - ${req.path}` });
