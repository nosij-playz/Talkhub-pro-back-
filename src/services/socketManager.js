const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key_here';

// Map: userId -> { socketId, user }
const onlineUsers = new Map();

const socketManager = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.user = decoded; // { id, username, displayName }
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user.id;
    console.log(`User ${userId} connected with socket ${socket.id}`);

    // Register user as online
    onlineUsers.set(userId, { socketId: socket.id, user: socket.user });

    try {
      await User.findByIdAndUpdate(userId, {
        socketId: socket.id,
        lastSeen: Date.now()
      });
    } catch (err) {
      console.error('DB update error on connection:', err);
    }

    // Broadcast updated online user list
    const onlineUsersList = Array.from(onlineUsers.values()).map(item => item.user);
    io.emit('onlineUsers', onlineUsersList);

    socket.on('sendMessage', async (data) => {
      const { receiver, text } = data;
      if (!text) return;

      try {
        const message = new Message({
          sender: userId,
          receiver,
          username: socket.user.username,
          displayName: socket.user.displayName,
          text
        });
        await message.save();

        // 1. Deliver to receiver if online
        const receiverData = onlineUsers.get(receiver);
        const receiverSocketId = receiverData ? receiverData.socketId : null;
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('newMessage', message);

          // Optimistically mark as delivered
          message.delivered = true;
          await message.save();
        }

        // 2. Send back to sender for confirmation
        socket.emit('newMessage', message);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('typing', ({ receiver, isTyping }) => {
      const receiverData = onlineUsers.get(receiver);
      const receiverSocketId = receiverData ? receiverData.socketId : null;
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing', {
          username: socket.user.username,
          displayName: socket.user.displayName,
          isTyping
        });
      }
    });

    socket.on('readMessages', async ({ messageIds, reader }) => {
      try {
        await Message.updateMany(
          { _id: { $in: messageIds } },
          { read: true }
        );

        // Notify the senders that messages were read
        const messages = await Message.find({ _id: { $in: messageIds } });
        const senders = [...new Set(messages.map(m => m.sender.toString()))];

        senders.forEach(senderId => {
          const senderSocketId = onlineUsers.get(senderId);
          if (senderSocketId) {
            io.to(senderSocketId).emit('messagesRead', {
              messageIds,
              reader
            });
          }
        });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    socket.on('disconnect', async () => {
      onlineUsers.delete(userId);
      try {
        await User.findByIdAndUpdate(userId, {
          socketId: null,
          lastSeen: Date.now()
        });
      } catch (err) {
        console.error('DB update error on disconnect:', err);
      }
      const onlineUsersList = Array.from(onlineUsers.values()).map(item => item.user);
      io.emit('onlineUsers', onlineUsersList);
      console.log(`User ${userId} disconnected`);
    });
  });
};

module.exports = socketManager;
