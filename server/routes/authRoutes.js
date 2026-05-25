const express = require('express');
const { register, login, getUsers } = require('../controllers/authController');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const { getNotifications, markNotificationRead } = require('../controllers/taskController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/users', protect, isAdmin, getUsers);
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/:id/read', protect, markNotificationRead);

module.exports = router;
