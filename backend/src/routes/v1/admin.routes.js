import { Router } from 'express';
import { getAllUsers, getAllTasks, deleteUser } from '../../controllers/admin.controller.js';
import auth from '../../middleware/auth.js';
import authorize from '../../middleware/role.js';
import { param } from 'express-validator';
import validate from '../../middleware/validate.js';

const router = Router();

// All admin routes require authentication + admin role
router.use(auth, authorize('admin'));

router.get('/users', getAllUsers);
router.get('/tasks', getAllTasks);
router.delete(
  '/users/:id',
  [param('id').isMongoId().withMessage('Invalid user ID format')],
  validate,
  deleteUser
);

export default router;
