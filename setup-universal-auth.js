#!/usr/bin/env node
// Universal RBAC + ABAC Auth Boilerplate Generator

const fs = require('fs');
const path = require('path');

const dirs = [
  'src/config',
  'src/models',
  'src/services',
  'src/middleware',
  'src/controllers',
  'src/routes',
  'src/policies',
  'src/utils',
  'src/seeds'
];

function makeDir(d) {
  if (!fs.existsSync(d)) {
    fs.mkdirSync(d, { recursive: true });
    console.log('📁', d);
  }
}
function makeFile(f, content) {
  fs.writeFileSync(f, content.trim() + '\n');
  console.log('📄', f);
}

dirs.forEach((d) => makeDir(path.join(process.cwd(), d)));

// --- Core files ---
makeFile(
  'package.json',
  `{
  "name": "universal-auth",
  "version": "1.0.0",
  "main": "src/server.js",
  "type": "commonjs",
  "scripts": { "start": "node src/server.js", "dev": "nodemon src/server.js" },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cookie-parser": "^1.4.6",
    "cors": "^2.8.5",
    "dotenv": "^16.4.0",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^7.6.1",
    "morgan": "^1.10.0"
  }
}`
);

makeFile(
  '.env.example',
  `
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/universal_auth
ACCESS_TOKEN_SECRET=supersecretkey
REFRESH_TOKEN_SECRET=refreshsecretkey
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY_DAYS=30
BCRYPT_SALT_ROUNDS=10
`
);

makeFile(
  'src/config/index.js',
  `
const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  mongoURI: process.env.MONGO_URI,
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '15m',
  refreshTokenExpiryDays: parseInt(process.env.REFRESH_TOKEN_EXPIRY_DAYS || '30'),
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '10')
};
`
);

makeFile(
  'src/config/db.js',
  `
const mongoose = require('mongoose');
const config = require('./index');

async function connectDB() {
  try {
    await mongoose.connect(config.mongoURI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ DB Error:', err.message);
    process.exit(1);
  }
}
module.exports = connectDB;
`
);

makeFile(
  'src/models/User.js',
  `
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('../config');

const schema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  role: { type: String, default: 'user' },
  attributes: { type: Map, of: String, default: {} },
  isActive: { type: Boolean, default: true }
});

schema.methods.setPassword = async function(pwd) {
  const salt = await bcrypt.genSalt(config.bcryptSaltRounds);
  this.passwordHash = await bcrypt.hash(pwd, salt);
};
schema.methods.validatePassword = async function(pwd) {
  return bcrypt.compare(pwd, this.passwordHash);
};

module.exports = mongoose.model('User', schema);
`
);

makeFile(
  'src/middleware/auth.middleware.js',
  `
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

module.exports = async function(req, res, next) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = h.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.accessTokenSecret);
    const user = await User.findById(decoded.sub);
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    req.user = { id: user.id, role: user.role, attributes: Object.fromEntries(user.attributes) };
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
};
`
);

makeFile(
  'src/middleware/rbac.middleware.js',
  `
module.exports = (roles = []) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  if (!roles.includes(req.user.role))
    return res.status(403).json({ error: 'Forbidden: insufficient role' });
  next();
};
`
);

makeFile(
  'src/services/policy.service.js',
  `
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '../policies/policies.json');
let policies = [];

function load() {
  policies = JSON.parse(fs.readFileSync(file, 'utf8'));
}
function evaluatePolicy(subject, resource, action, env = {}) {
  const applicable = policies.filter(
    p => (p.resource === resource.type || p.resource === '*') && (p.action === action || p.action === '*')
  );
  for (const p of applicable) {
    const fn = new Function('subject','resource','env', 'return ' + p.condition);
    if (fn(subject, resource, env)) return true;
  }
  return false;
}
load();
module.exports = { evaluatePolicy };
`
);

makeFile(
  'src/policies/policies.json',
  `[
  { "id": "P1", "description": "Admin full access", "resource": "*", "action": "*", "condition": "subject.role === 'admin'" },
  { "id": "P2", "description": "Owner rule", "resource": "*", "action": "*", "condition": "resource.owner === subject.id" }
]`
);

makeFile(
  'src/controllers/auth.controller.js',
  `
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const config = require('../config');

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await User.findOne({ email })) return res.status(400).json({ error: 'Email used' });
  const u = new User({ name, email, role });
  await u.setPassword(password);
  await u.save();
  res.status(201).json({ message: 'User created' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const u = await User.findOne({ email });
  if (!u || !(await u.validatePassword(password)))
    return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ sub: u.id }, config.accessTokenSecret, { expiresIn: config.accessTokenExpiry });
  res.json({ accessToken: token, user: { id: u.id, role: u.role } });
};
`
);

makeFile(
  'src/routes/auth.routes.js',
  `
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/auth.controller');
const auth = require('../middleware/auth.middleware');
const rbac = require('../middleware/rbac.middleware');

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.get('/me', auth, (req, res) => res.json(req.user));
router.get('/admin', auth, rbac(['admin']), (req, res) => res.json({ msg: 'Admin zone' }));

module.exports = router;
`
);

makeFile(
  'src/app.js',
  `
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const app = express();
connectDB();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use('/auth', authRoutes);
app.get('/', (req,res)=>res.send('✅ Universal Auth Running'));
module.exports = app;
`
);

makeFile(
  'src/server.js',
  `
const app = require('./app');
const config = require('./config');
app.listen(config.port, ()=>console.log('🚀 Server on port', config.port));
`
);

console.log('\n✅ Universal Auth Boilerplate generated successfully.');
console.log('👉 Run: npm install && npm run dev\n');
