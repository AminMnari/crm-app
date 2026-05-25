const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');

// Create or get a private chat
router.post('/private', authMiddleware.protect, chatController.getOrCreatePrivateChat);

// Get or create the group chat
router.get('/group', authMiddleware.protect, chatController.getOrCreateGroupChat);

// List all chats for the current user
router.get('/', authMiddleware.protect, chatController.listUserChats);

module.exports = router; 