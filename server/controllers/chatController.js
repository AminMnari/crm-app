const Chat = require('../models/Chat');
const User = require('../models/User');

// Create or get a private chat between two users
const getOrCreatePrivateChat = async (req, res) => {
  try {
    const { userId } = req.body;
    const currentUserId = req.user._id;
    if (!userId || userId === currentUserId.toString()) {
      return res.status(400).json({ message: 'Invalid userId' });
    }
    let chat = await Chat.findOne({
      type: 'private',
      members: { $all: [currentUserId, userId], $size: 2 }
    });
    if (!chat) {
      chat = await Chat.create({
        type: 'private',
        members: [currentUserId, userId]
      });
    }
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get or create the group chat (all users)
const getOrCreateGroupChat = async (req, res) => {
  try {
    let chat = await Chat.findOne({ type: 'group' });
    if (!chat) {
      const users = await User.find({}, '_id');
      chat = await Chat.create({
        type: 'group',
        name: 'General',
        members: users.map(u => u._id)
      });
    }
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// List all chats for the current user
const listUserChats = async (req, res) => {
  try {
    const chats = await Chat.find({ members: req.user._id })
      .populate('members', 'name role email')
      .sort('-updatedAt');
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getOrCreatePrivateChat,
  getOrCreateGroupChat,
  listUserChats
}; 