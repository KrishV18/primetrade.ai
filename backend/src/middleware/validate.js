import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

/**
 * Validation middleware.
 * Checks express-validator results and returns 400 with detailed errors
 * if any validation rules failed.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));

    return res.status(400).json({
      status: 'fail',
      message: 'Validation failed',
      errors: extractedErrors,
    });
  }

  next();
};

export default validate;
