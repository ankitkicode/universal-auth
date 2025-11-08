const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');
const User = require('../models/User');
const config = require('../config');

function signAccessToken(user) {
  const payload = {
    sub: user._id,
    role: user.role,
    attributes: Object.fromEntries(user.attributes || [])
  };
  return jwt.sign(payload, config.accessTokenSecret, { expiresIn: config.accessTokenExpiry });
}

function generateRefreshValue() {
  return crypto.randomBytes(64).toString('hex');
}

function hashToken(token) {
  return crypto.createHmac('sha256', config.refreshTokenSecret).update(token).digest('hex');
}

async function createRefreshToken(user, ip) {
  const val = generateRefreshValue();
  const tokenHash = hashToken(val);
  const expiresAt = new Date(Date.now() + config.refreshTokenExpiryDays * 24 * 60 * 60 * 1000);
  const dbToken = await RefreshToken.create({
    user: user._id,
    tokenHash,
    expiresAt,
    createdByIp: ip
  });
  return { tokenValue: val, dbToken };
}

async function rotateRefreshToken(oldTokenValue, ip) {
  const tokenHash = hashToken(oldTokenValue);
  const oldToken = await RefreshToken.findOne({ tokenHash }).populate('user');
  if (!oldToken) return { error: 'not_found' };
  if (oldToken.revoked) return { error: 'revoked', dbToken: oldToken };
  if (oldToken.expiresAt < new Date()) return { error: 'expired', dbToken: oldToken };

  // create new
  const newValue = generateRefreshValue();
  const newHash = hashToken(newValue);
  const expiresAt = new Date(Date.now() + config.refreshTokenExpiryDays * 24 * 60 * 60 * 1000);
  const newDbToken = await RefreshToken.create({
    user: oldToken.user._id,
    tokenHash: newHash,
    expiresAt,
    createdByIp: ip
  });

  oldToken.revoked = true;
  oldToken.revokedAt = new Date();
  oldToken.revokedByIp = ip;
  oldToken.reasonRevoked = 'rotated';
  oldToken.replacedByToken = newDbToken._id;
  await oldToken.save();

  return { newValue, dbToken: newDbToken, user: oldToken.user };
}

async function revokeToken(tokenValue, ip, reason = 'manual') {
  const tokenHash = hashToken(tokenValue);
  const token = await RefreshToken.findOne({ tokenHash });
  if (!token) return;
  token.revoked = true;
  token.revokedAt = new Date();
  token.revokedByIp = ip;
  token.reasonRevoked = reason;
  await token.save();
}

async function revokeAllUserTokens(userId, ip, reason = 'revoke_all') {
  await RefreshToken.updateMany(
    { user: userId, revoked: false },
    { revoked: true, revokedAt: new Date(), revokedByIp: ip, reasonRevoked: reason }
  );
}

function verifyAccessToken(token) {
  try {
    return jwt.verify(token, config.accessTokenSecret);
  } catch {
    return null;
  }
}

module.exports = {
  signAccessToken,
  createRefreshToken,
  rotateRefreshToken,
  revokeToken,
  revokeAllUserTokens,
  verifyAccessToken
};
