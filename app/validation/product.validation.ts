import Joi from 'joi';

export const productCreateSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Product name is required',
      'string.min': 'Product name must be at least 2 characters long',
      'string.max': 'Product name cannot exceed 100 characters'
    }),
  category: Joi.string()
    .required()
    .messages({
      'string.empty': 'Category is required'
    }),
  description: Joi.string()
    .trim()
    .min(10)
    .max(1000)
    .required()
    .messages({
      'string.empty': 'Product description is required',
      'string.min': 'Product description must be at least 10 characters long',
      'string.max': 'Product description cannot exceed 1000 characters'
    })
});

export const productUpdateSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Product name is required',
      'string.min': 'Product name must be at least 2 characters long',
      'string.max': 'Product name cannot exceed 100 characters'
    }),
  category: Joi.string()
    .required()
    .messages({
      'string.empty': 'Category is required'
    }),
  description: Joi.string()
    .trim()
    .min(10)
    .max(1000)
    .required()
    .messages({
      'string.empty': 'Product description is required',
      'string.min': 'Product description must be at least 10 characters long',
      'string.max': 'Product description cannot exceed 1000 characters'
    })
});
