import { Router } from 'express';
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} from '../../controllers/task.controller.js';
import {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
  listTasksValidator,
} from '../../validators/task.validator.js';
import validate from '../../middleware/validate.js';
import auth from '../../middleware/auth.js';

const router = Router();

// All task routes require authentication
router.use(auth);

router
  .route('/')
  .get(listTasksValidator, validate, getTasks)
  .post(createTaskValidator, validate, createTask);

router
  .route('/:id')
  .get(taskIdValidator, validate, getTask)
  .put(updateTaskValidator, validate, updateTask)
  .delete(taskIdValidator, validate, deleteTask);

export default router;
