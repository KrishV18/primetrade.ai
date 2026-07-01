import User from '../models/User.js';
import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       403:
 *         description: Not authorized
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-__v');

    res.status(200).json({
      status: 'success',
      results: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/admin/tasks:
 *   get:
 *     summary: Get all tasks across all users (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all tasks
 *       403:
 *         description: Not authorized
 */
export const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find()
      .populate('owner', 'name email role')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: tasks.length,
      data: { tasks },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @swagger
 * /api/v1/admin/users/{id}:
 *   delete:
 *     summary: Delete a user and their tasks (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to delete
 *     responses:
 *       200:
 *         description: User deleted
 *       403:
 *         description: Not authorized
 *       404:
 *         description: User not found
 */
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      throw new ApiError(400, 'You cannot delete your own account through this route.');
    }

    // Delete all tasks owned by this user
    await Task.deleteMany({ owner: user._id });

    // Delete the user
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: `User '${user.name}' and their tasks have been deleted.`,
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
