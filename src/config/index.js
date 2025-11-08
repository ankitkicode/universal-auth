const path = require('path');
const dotenv = require('dotenv');
dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';

module.exports = {
  nodeEnv: NODE_ENV,
  port: parseInt(process.env.PORT, 10) || 5000,
  mongoURI: process.env.MONGO_URI,
  clientURL: process.env.CLIENT_URL || 'http://localhost:3000',
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m',
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  refreshTokenExpiryDays: parseInt(process.env.REFRESH_TOKEN_EXPIRY_DAYS || '30', 10),
  cookie: {
    name: process.env.REFRESH_COOKIE_NAME || 'refreshToken',
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: process.env.REFRESH_COOKIE_SAMESITE || 'Strict',
    path: process.env.REFRESH_COOKIE_PATH || '/auth/refresh'
  },
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10),
  policyPath: process.env.POLICY_PATH || path.resolve(process.cwd(), 'src/policies/policies.json'),
  logLevel: process.env.LOG_LEVEL || (NODE_ENV === 'production' ? 'info' : 'debug')
};
