exports.success = (res, data = {}, message = 'Success', code = 200) => {
  res.status(code).json({
    success: true,
    message,
    data
  });
};

exports.error = (res, message = 'Something went wrong', code = 400, details = null) => {
  res.status(code).json({
    success: false,
    message,
    ...(details && { details })
  });
};


// ✅ Benefit → every controller returns identical JSON structure.
// Example use:

// const { success, error } = require('../utils/response');
// success(res, user, 'User registered');
// error(res, 'Invalid token', 401);
