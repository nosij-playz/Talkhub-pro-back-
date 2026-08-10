const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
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

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { username, displayName, currentPassword, newPassword, confirmPassword } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let changed = false;

    if (typeof displayName === 'string') {
      const trimmedDisplayName = displayName.trim();
      const nextDisplayName = trimmedDisplayName.length === 0 ? user.username : trimmedDisplayName;

      if (nextDisplayName !== user.displayName) {
        user.displayName = nextDisplayName;
        changed = true;
      }
    }

    if (username && username.trim()) {
      const normalizedUsername = username.trim().toLowerCase();

      if (normalizedUsername !== user.username) {
        const existing = await User.findOne({ username: normalizedUsername, _id: { $ne: user._id } });
        if (existing) {
          return res.status(409).json({ error: 'Username already exists' });
        }

        user.username = normalizedUsername;
        changed = true;
      }
    }

    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required' });
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      if (!newPassword || !confirmPassword) {
        return res.status(400).json({ error: 'Please enter the new password and confirm it' });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match' });
      }

      user.password = newPassword;
      changed = true;
    }

    if (!changed) {
      return res.status(400).json({ error: 'No changes were provided' });
    }

    await user.save();

    const token = jwt.sign({ id: user._id, username: user.username, displayName: user.displayName || user.username }, JWT_SECRET, { expiresIn: '7d' });
    const userPayload = { _id: user._id.toString(), id: user._id.toString(), username: user.username, displayName: user.displayName || user.username };

    res.json({ token, user: userPayload });
  } catch (error) {
    console.error('Profile update failed:', error);
    res.status(500).json({ error: 'Unable to update profile' });
  }
});

module.exports = router;