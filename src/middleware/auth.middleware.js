const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

module.exports = async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing auth token' });

    const token = header.split(' ')[1];
    let payload;
    try {
      payload = jwt.verify(token, config.accessTokenSecret);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) return res.status(401).json({ error: 'User not found or inactive' });

    req.user = {
      id: user._id,
      name: user.name,
      role: user.role,
      attributes: Object.fromEntries(user.attributes || [])
    };
    next();
  } catch (err) {
    console.error('Auth middleware error', err.message);
    res.status(500).json({ error: 'Auth failure' });
  }
};
