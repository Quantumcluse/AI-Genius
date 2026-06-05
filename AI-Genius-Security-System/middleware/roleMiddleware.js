const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      throw new Error('Forbidden: You do not have permission to access this resource');
    }
    next();
  };
};

export { restrictTo };