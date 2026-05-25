import { io } from 'socket.io-client';

// Use environment variable or fallback to localhost
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket'],
    });
  }
  return socket;
};

// Usage:
// import { getSocket } from '../services/socket';
// const socket = getSocket();
// socket.emit('joinChats', [chatId1, chatId2]);
// socket.on('newMessage', (msg) => { ... }); 