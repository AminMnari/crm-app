import React, { useEffect, useState, useRef } from 'react';
import { getSocket } from '../services/socket';
import API from '../services/api';

const drawerStyle = {
  position: 'fixed',
  top: 0,
  right: 0,
  width: '350px',
  height: '100%',
  background: '#fff',
  boxShadow: '-2px 0 8px rgba(0,0,0,0.15)',
  zIndex: 2000,
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.3s ease',
};

const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  background: 'rgba(0,0,0,0.2)',
  zIndex: 1999,
};

export default function MessengerDrawer({ open, onClose }) {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const socketRef = useRef(null);

  // Fetch chats and join rooms on open
  useEffect(() => {
    if (!open) return;
    API.get('/chats').then(res => {
      setChats(res.data);
      const chatIds = res.data.map(c => c._id);
      const socket = getSocket();
      socket.emit('joinChats', chatIds);
      socketRef.current = socket;
    });
    // Cleanup on close
    return () => {
      setChats([]);
      setSelectedChat(null);
      setMessages([]);
      setMessageInput('');
    };
  }, [open]);

  // Fetch messages when a chat is selected
  useEffect(() => {
    if (!selectedChat) return;
    API.get(`/messages/${selectedChat._id}`).then(res => {
      setMessages(res.data);
    });
    // Listen for new messages
    const socket = socketRef.current;
    if (!socket) return;
    const handleNewMessage = (msg) => {
      if (msg.chatId === selectedChat._id) {
        setMessages(prev => [...prev, msg]);
      }
    };
    socket.on('newMessage', handleNewMessage);
    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [selectedChat]);

  // Send message
  const handleSend = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedChat) return;
    const res = await API.post('/messages', {
      chatId: selectedChat._id,
      content: messageInput.trim(),
    });
    setMessageInput('');
    // Emit via socket
    const socket = socketRef.current;
    if (socket) {
      socket.emit('sendMessage', {
        chatId: selectedChat._id,
        content: res.data.content,
        sender: res.data.sender, // user id
        _id: res.data._id,
        createdAt: res.data.createdAt,
      });
    }
    setMessages(prev => [...prev, res.data]);
  };

  if (!open) return null;
  return (
    <>
      <div style={overlayStyle} onClick={onClose} />
      <div style={drawerStyle}>
        <button style={{ alignSelf: 'flex-end', margin: 8 }} onClick={onClose}>
          Close
        </button>
        <div style={{ flex: 1, display: 'flex' }}>
          <div style={{ width: '40%', borderRight: '1px solid #eee', padding: 8, overflowY: 'auto' }}>
            <strong>Chat List</strong>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {chats.map(chat => (
                <li
                  key={chat._id}
                  style={{
                    padding: 8,
                    background: selectedChat && selectedChat._id === chat._id ? '#e3f2fd' : 'transparent',
                    borderRadius: 6,
                    cursor: 'pointer',
                    marginBottom: 4,
                  }}
                  onClick={() => setSelectedChat(chat)}
                >
                  {chat.type === 'group' ? (chat.name || 'Group Chat') :
                    (chat.members && chat.members.filter(m => m._id !== (window.user?._id)).map(m => m.name).join(', '))
                  }
                </li>
              ))}
            </ul>
          </div>
          <div style={{ flex: 1, padding: 8, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <strong>Chat Window</strong>
            <div style={{ flex: 1, overflowY: 'auto', margin: '8px 0', background: '#f8fafc', borderRadius: 8, padding: 8 }}>
              {selectedChat ? (
                messages.length === 0 ? <div style={{ color: '#888' }}>No messages yet.</div> :
                  messages.map(msg => (
                    <div key={msg._id} style={{ marginBottom: 8 }}>
                      <span style={{ fontWeight: 600 }}>{msg.sender?.name || 'User'}: </span>
                      <span>{msg.content}</span>
                      <span style={{ color: '#aaa', fontSize: 10, marginLeft: 8 }}>{new Date(msg.createdAt).toLocaleTimeString()}</span>
                    </div>
                  ))
              ) : <div style={{ color: '#888' }}>Select a chat to view messages.</div>}
            </div>
            {selectedChat && (
              <form onSubmit={handleSend} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={messageInput}
                  onChange={e => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  style={{ flex: 1, borderRadius: 6, border: '1px solid #ccc', padding: 8 }}
                />
                <button type="submit" style={{ borderRadius: 6, background: '#1976d2', color: '#fff', border: 'none', padding: '8px 16px' }}>
                  Send
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
} 