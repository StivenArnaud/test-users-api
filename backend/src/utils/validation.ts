import Joi from 'joi';

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

export const createUserSchema = Joi.object({
  nom: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('admin', 'user').optional(),
  actif: Joi.boolean().optional()
});

export const updateUserSchema = Joi.object({
  nom: Joi.string().min(2).max(50).optional(),
  email: Joi.string().email().optional(),
  password: Joi.string().min(6).optional(),
  role: Joi.string().valid('admin', 'user').optional(),
  actif: Joi.boolean().optional()
}).min(1);

export const querySchema = Joi.object({
  page: Joi.string().pattern(/^\d+$/).optional(),
  limit: Joi.string().pattern(/^\d+$/).optional(),
  search: Joi.string().optional(),
  nom: Joi.string().optional(),
  email: Joi.string().optional()
});