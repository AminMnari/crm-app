const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

// Get messages for a chat
router.get('/:chatId', authMiddleware.protect, messageController.getMessages);

// Send a message to a chat
router.post('/', authMiddleware.protect, messageController.sendMessage);

module.exports = router; 