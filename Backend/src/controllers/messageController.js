const Message = require('../models/Message');
const User = require('../models/User');

exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find().sort({ timestamp: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

exports.getMessagesWithContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    const userId = req.user.id || req.user._id;
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: contactId },
        { sender: contactId, receiver: userId },
      ],
    }).sort({ timestamp: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    }).sort({ timestamp: -1 });

    const users = await User.find({}).select('_id username displayName');
    const userMap = new Map(users.map((user) => [user._id.toString(), user]));

    const conversationsMap = new Map();
    messages.forEach((message) => {
      const otherUserId = message.sender.toString() === userId ? message.receiver.toString() : message.sender.toString();
      const existing = conversationsMap.get(otherUserId);
      if (!existing || message.timestamp > existing.timestamp) {
        const contact = userMap.get(otherUserId);
        const resolvedDisplayName = message.displayName?.trim() || contact?.displayName?.trim() || contact?.username?.trim() || message.username?.trim() || 'Unknown';
        conversationsMap.set(otherUserId, {
          contactId: otherUserId,
          displayName: resolvedDisplayName,
          lastMessage: message.text,
          lastMessageTime: message.timestamp,
          unreadCount: 0,
          timestamp: message.timestamp,
        });
      }
    });

    const conversations = Array.from(conversationsMap.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
};

exports.createMessage = async (req, res) => {
  try {
    const { text, receiver } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Message text is required' });
    }
    const { username, displayName, id, _id } = req.user;
    const message = new Message({
      sender: id || _id,
      receiver,
      username,
      displayName,
      text,
    });
    await message.save();
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message' });
  }
};