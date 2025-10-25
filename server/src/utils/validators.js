const Joi = require('joi');

exports.registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid("User", "Developer").optional() // ✅ allow role here
});


exports.loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

exports.issueSchema = Joi.object({
  title: Joi.string().min(3).required(),
  description: Joi.string().min(5).required(), // ✅ Required Now
  priority: Joi.string().valid('Low', 'Medium', 'High').required(),
  assignee: Joi.string().optional(),
  status: Joi.string().valid('Open', 'In-Progress', 'Resolved').optional()
});

exports.commentSchema = Joi.object({
  content: Joi.string().min(1).required(),
  parent: Joi.string().optional()
});
