const User = require('../models/User');
const { signAccessToken, createRefreshToken, rotateRefreshToken, revokeToken } = require('../services/token.service');
const config = require('../config');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, attributes } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    if (await User.findOne({ email })) return res.status(400).json({ error: 'Email exists' });

    const user = new User({ name, email, role, attributes });
    await user.setPassword(password);
    await user.save();
    return res.status(201).json({ message: 'Registered', id: user._id });
  } catch (err) {
    console.error('Register error', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await user.validatePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const accessToken = signAccessToken(user);
    const { tokenValue } = await createRefreshToken(user, req.ip);

    res.cookie(config.cookie.name, tokenValue, {
      httpOnly: config.cookie.httpOnly,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      path: config.cookie.path,
      maxAge: config.refreshTokenExpiryDays * 24 * 60 * 60 * 1000
    });

    user.lastLoginAt = new Date();
    await user.save();

    res.json({ accessToken, user: { id: user._id, name: user.name, role: user.role } });
  } catch (err) {
    console.error('Login error', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.refresh = async (req, res) => {
  try {
    const cookie = req.cookies[config.cookie.name];
    if (!cookie) return res.status(401).json({ error: 'Missing refresh token' });

    const result = await rotateRefreshToken(cookie, req.ip);
    if (result.error) {
      res.clearCookie(config.cookie.name, { path: config.cookie.path });
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const newAccess = signAccessToken(result.user);
    res.cookie(config.cookie.name, result.newValue, {
      httpOnly: config.cookie.httpOnly,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      path: config.cookie.path,
      maxAge: config.refreshTokenExpiryDays * 24 * 60 * 60 * 1000
    });

    return res.json({ accessToken: newAccess });
  } catch (err) {
    console.error('Refresh error', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.logout = async (req, res) => {
  try {
    const cookie = req.cookies[config.cookie.name];
    if (cookie) await revokeToken(cookie, req.ip, 'logout');
    res.clearCookie(config.cookie.name, { path: config.cookie.path });
    res.json({ message: 'Logged out' });
  } catch (err) {
    console.error('Logout error', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};
