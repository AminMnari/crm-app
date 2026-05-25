const Message = require('../models/Message');
const Chat = require('../models/Chat');

// Get messages for a chat
exports.getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const messages = await Message.find({ chat: chatId })
      .populate('sender', 'name role email')
      .sort('createdAt');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Send a message to a chat
exports.sendMessage = async (req, res) => {
  try {
    const { chatId, content } = req.body;
    if (!content) return res.status(400).json({ message: 'Message content required' });
    const message = await Message.create({
      chat: chatId,
      sender: req.user._id,
      content
    });
    // Optionally update chat's updatedAt
    await Chat.findByIdAndUpdate(chatId, { updatedAt: new Date() });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}; 