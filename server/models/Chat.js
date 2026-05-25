const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['private', 'group'],
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  name: {
    type: String,
    required: function() { return this.type === 'group'; }
  }
}, { timestamps: true });

module.exports = mongoose.model('Chat', ChatSchema); 