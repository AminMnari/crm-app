const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const http = require('http');
const { Server: SocketIOServer } = require('socket.io');

// Load environment variables
dotenv.config();

console.log('=== CRM BACKEND STARTED ===');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'server', 'server', 'uploads')));

// Import route files
const authRoutes = require('./routes/authRoutes.js');
const dashboardRoutes = require('./routes/dashboard.js');
const taskRoutes = require('./routes/taskRoutes.js');
const clientRoutes = require('./routes/clientRoutes.js');
const chatRoutes = require('./routes/chatRoutes.js');
const messageRoutes = require('./routes/messageRoutes.js');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/messages', messageRoutes);

// Example route
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running!' });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/crm')
  .then(() => {
  console.log('MongoDB connected');
}).catch(err => {
  console.error('MongoDB connection error:', err);
  // Do not exit; just log the error
});

process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', err => {
  console.error('Unhandled Rejection:', err);
});

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Socket.IO real-time messaging
io.on('connection', (socket) => {
  // Join all chat rooms the user is part of
  socket.on('joinChats', (chatIds) => {
    if (Array.isArray(chatIds)) {
      chatIds.forEach(chatId => socket.join(chatId));
    }
  });

  // Listen for sending a message
  socket.on('sendMessage', (message) => {
    // message: { chatId, content, sender }
    if (message && message.chatId) {
      // Broadcast to all users in the chat room
      io.to(message.chatId).emit('newMessage', message);
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});