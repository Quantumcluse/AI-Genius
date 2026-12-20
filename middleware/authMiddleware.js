/**
 * Lets a request through only with a valid access token in the Authorization
 * header, and puts its user on req.user.
 */
export const createProtect = (tokens) => (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  const payload = scheme === "Bearer" && token ? tokens.verifyAccess(token) : null;
  if (!payload) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized to access this route" });
  }
  req.user = { id: payload.sub, email: payload.email, role: payload.role };
  return next();
};
