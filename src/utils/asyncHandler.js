module.exports = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};


// ✅ Wrap any controller:
// const asyncHandler = require('../utils/asyncHandler');

// exports.login = asyncHandler(async (req, res) => {
//   const user = await User.findOne({ email: req.body.email });
//   if (!user) throw new Error('User not found');
//   res.json(user);
// });
