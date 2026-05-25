const express = require('express');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const {
  getTasks,
  getClientTasks,
  createTask,
  updateTask,
  deleteTask,
  markTaskComplete,
  verifyAndDeleteTask,
  cancelTaskVerification,
  getAllTasksWithDeleted
} = require('../controllers/taskController');

const router = express.Router();

router.route('/').get(protect, getTasks).post(protect, createTask);
router.route('/client/:clientId').get(protect, getClientTasks);
router.route('/history').get(protect, getAllTasksWithDeleted);
router.route('/:id').patch(protect, updateTask).delete(protect, deleteTask);
router.route('/:id/complete').patch(protect, markTaskComplete);
router.route('/:id/verify').delete(protect, isAdmin, verifyAndDeleteTask);
router.route('/:id/cancel-verification').patch(protect, isAdmin, cancelTaskVerification);

module.exports = router;
