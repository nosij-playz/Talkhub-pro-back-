const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key_here';

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, password, displayName } = req.body;
    const normalizedUsername = (username || '').trim().toLowerCase();

    if (!normalizedUsername || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const existing = await User.findOne({ username: normalizedUsername });
    if (existing) return res.status(409).json({ error: 'Username already exists' });

    const user = new User({
      username: normalizedUsername,
      password,
      displayName: (displayName || normalizedUsername).trim(),
    });
    await user.save();
    const token = jwt.sign({ id: user._id, username: user.username, displayName: user.displayName || user.username }, JWT_SECRET, { expiresIn: '7d' });
    const userPayload = { _id: user._id.toString(), id: user._id.toString(), username: user.username, displayName: user.displayName };
    res.status(201).json({ token, user: userPayload });
  } catch (error) {
    res.status(500).json({ error: 'Unable to complete registration' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const normalizedUsername = (username || '').trim().toLowerCase();

    if (!normalizedUsername || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const user = await User.findOne({ username: normalizedUsername });
    if (!user) return res.status(401).json({ error: 'Invalid username or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Wrong password' });

    const token = jwt.sign({ id: user._id, username: user.username, displayName: user.displayName || user.username }, JWT_SECRET, { expiresIn: '7d' });
    const userPayload = { _id: user._id.toString(), id: user._id.toString(), username: user.username, displayName: user.displayName };
    res.json({ token, user: userPayload });
  } catch (error) {
    res.status(500).json({ error: 'Unable to complete login' });
  }
});

module.exports = router;