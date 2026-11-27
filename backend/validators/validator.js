const { body, param, query, validationResult } = require('express-validator');
const logger = require('../config/logger');

const validateResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map(({ msg, path, location }) => ({ msg, path, location }));
    logger.warn('Input validation failed', { errors: details, path: req.originalUrl });
    return res.status(400).json({
      status: false,
      message: 'Validation failed',
      errors: details
    });
  }
  next();
};

const validateSignup = [
  body('username')
    .isString().withMessage('Username must be a string').bail()
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 100 }).withMessage('Username must be 3 to 100 characters long'),
  body('email')
    .isString().withMessage('Email must be a string').bail()
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .isLength({ max: 254 }).withMessage('Email is too long')
    .toLowerCase(),
  body('password')
    .isString().withMessage('Password must be a string').bail()
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 bytes'),
  validateResult
];

const validateLogin = [
  body('password')
    .isString().withMessage('Password must be a string').bail()
    .notEmpty().withMessage('Password is required'),
  body('username').optional()
    .isString().withMessage('Username must be a string').bail()
    .trim().notEmpty().withMessage('Username cannot be empty'),
  body('email').optional()
    .isString().withMessage('Email must be a string').bail()
    .trim().isEmail().withMessage('Please provide a valid email address').toLowerCase(),
  body().custom((value, { req }) => {
    if (!req.body.username && !req.body.email) {
      throw new Error('Either username or email must be provided for login');
    }
    return true;
  }),
  validateResult
];

const validateEmployee = [
  body('first_name')
    .isString().withMessage('First name must be a string').bail()
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ max: 100 }).withMessage('First name is too long'),
  body('last_name')
    .isString().withMessage('Last name must be a string').bail()
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ max: 100 }).withMessage('Last name is too long'),
  body('email')
    .isString().withMessage('Email must be a string').bail()
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid employee email address')
    .isLength({ max: 254 }).withMessage('Email is too long')
    .toLowerCase(),
  body('position')
    .isString().withMessage('Position must be a string').bail()
    .trim()
    .notEmpty().withMessage('Position is required')
    .isLength({ max: 100 }).withMessage('Position is too long'),
  body('salary')
    .custom((value) => typeof value === 'string' || typeof value === 'number')
    .withMessage('Salary must be a number').bail()
    .notEmpty().withMessage('Salary is required')
    .isFloat({ min: 0 }).withMessage('Salary must be a non-negative number'),
  body('date_of_joining')
    .isString().withMessage('Date of joining must be a string').bail()
    .notEmpty().withMessage('Date of joining is required')
    .isISO8601({ strict: true }).withMessage('Date of joining must be a valid date format (YYYY-MM-DD)')
    .toDate(),
  body('department')
    .isString().withMessage('Department must be a string').bail()
    .trim()
    .notEmpty().withMessage('Department is required')
    .isLength({ max: 100 }).withMessage('Department is too long'),
  body('user').not().exists().withMessage('Employee owner cannot be supplied'),
  validateResult
];

const validateEmployeeParamId = [
  param('eid').isString().bail().isMongoId().withMessage('Employee ID must be a valid MongoDB ObjectId'),
  validateResult
];

const validateEmployeeQueryId = [
  query('eid').isString().bail().isMongoId().withMessage('Employee ID must be a valid MongoDB ObjectId'),
  validateResult
];

const validateEmployeeSearch = [
  query(['department', 'position']).optional()
    .isString().withMessage('Search values must be strings').bail()
    .isLength({ max: 100 }).withMessage('Search values cannot exceed 100 characters')
    .custom((value) => !/[\x00-\x1f\x7f]/.test(value))
    .withMessage('Search values cannot contain control characters'),
  validateResult
];

module.exports = {
  validateSignup,
  validateLogin,
  validateEmployee,
  validateEmployeeParamId,
  validateEmployeeQueryId,
  validateEmployeeSearch
};