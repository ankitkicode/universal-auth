const Joi = require('joi');

exports.validateBody = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error)
    return res.status(400).json({ success: false, message: error.details[0].message });
  next();
};

// Common Schemas
exports.schemas = {
  register: Joi.object({
    name: Joi.string().min(2).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
};


// ✅ Example use in route:
// const { validateBody, schemas } = require('../utils/validation');
// router.post('/register', validateBody(schemas.register), authCtrl.register);
