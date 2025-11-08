module.exports = function rbac(allowed = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!Array.isArray(allowed) || allowed.length === 0) return next();
    if (!allowed.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden: insufficient role' });
    next();
  };
};
