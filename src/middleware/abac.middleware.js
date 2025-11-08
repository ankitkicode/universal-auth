const { evaluatePolicy } = require('../services/policy.service');

module.exports = function abac(resourceType, action) {
  return async (req, res, next) => {
    try {
      const subject = req.user;
      const resource = { type: resourceType, ...(req.resource || {}) };
      const env = { time: new Date(), ip: req.ip };
      const context = req.context || {}; // controllers can set req.context for create operations

      const allowed = evaluatePolicy(subject, resource, action, env, context);
      if (!allowed) return res.status(403).json({ error: 'Access denied by policy' });
      next();
    } catch (err) {
      console.error('ABAC middleware error', err.message);
      res.status(500).json({ error: 'Policy evaluation error' });
    }
  };
};
