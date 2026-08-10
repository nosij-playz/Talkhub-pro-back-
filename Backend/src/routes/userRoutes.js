const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select('_id username displayName');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ✅ Get current user profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('_id username displayName lastSeen');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      _id: user._id.toString(),
      id: user._id.toString(),
      username: user.username,
      displayName: user.displayName || user.username,
      lastSeen: user.lastSeen,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ✅ Update profile (displayName)
router.put('/me', auth, async (req, res) => {
  try {
    const { displayName, username } = req.body || {};

    const update = {};
    if (typeof displayName === 'string' && displayName.trim()) {
      update.displayName = displayName.trim();
    }
    if (typeof username === 'string' && username.trim()) {
      const normalized = username.trim().toLowerCase();
      const existing = await User.findOne({ username: normalized, _id: { $ne: req.user.id } });
      if (existing) {
        return res.status(409).json({ error: 'Username already taken' });
      }
      update.username = normalized;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).select('_id username displayName');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      _id: user._id.toString(),
      id: user._id.toString(),
      username: user.username,
      displayName: user.displayName || user.username,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ✅ Change password
router.put('/me/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    if (String(newPassword).length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(401).json({ error: 'Wrong password' });

    user.password = newPassword;
    await user.save();

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password' });
  }
});

module.exports = router;

