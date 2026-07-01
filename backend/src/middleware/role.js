import ApiError from '../utils/ApiError.js';

/**
 * Role-based authorization middleware factory.
 * Returns middleware that checks if req.user.role is in the allowed roles.
 *
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'user')
 * @returns {Function} Express middleware
 *
 * @example
 * router.get('/admin-only', auth, authorize('admin'), controller);
 * router.get('/both', auth, authorize('admin', 'user'), controller);
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required before authorization.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Access denied. Role '${req.user.role}' is not authorized for this resource.`)
      );
    }

    next();
  };
};

export default authorize;
