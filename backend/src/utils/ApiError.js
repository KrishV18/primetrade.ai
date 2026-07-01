/**
 * Custom API Error class for consistent error handling.
 * Extends the native Error class with an HTTP status code and
 * an operational flag to distinguish expected errors from bugs.
 */
class ApiError extends Error {
  constructor(statusCode, message, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
