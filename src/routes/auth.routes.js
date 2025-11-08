const express = require('express');
const router = express.Router();
const cookieParser = require('cookie-parser');
const authCtrl = require('../controllers/auth.controller');
const auth = require('../middleware/auth.middleware');
const rbac = require('../middleware/rbac.middleware');

router.use(cookieParser());

router.post('/register', authCtrl.register);
router.post('/login', authCtrl.login);
router.post('/refresh', authCtrl.refresh);
router.post('/logout', authCtrl.logout);

// Example protected endpoints
router.get('/me', auth, (req, res) => res.json(req.user));
router.get('/admin-only', auth, rbac(['admin']), (req, res) => res.json({ msg: 'admin area' }));

module.exports = router;

