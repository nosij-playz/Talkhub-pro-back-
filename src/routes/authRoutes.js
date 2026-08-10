const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key_here';

// ============ AUTHENTICATION ============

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
    
    const token = jwt.sign(
      { id: user._id, username: user.username, displayName: user.displayName || user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    const userPayload = {
      _id: user._id.toString(),
      id: user._id.toString(),
      username: user.username,
      displayName: user.displayName
    };
    
    res.status(201).json({ token, user: userPayload });
  } catch (error) {
    console.error('❌ Registration error:', error);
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

    const token = jwt.sign(
      { id: user._id, username: user.username, displayName: user.displayName || user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    const userPayload = {
      _id: user._id.toString(),
      id: user._id.toString(),
      username: user.username,
      displayName: user.displayName
    };
    
    res.json({ token, user: userPayload });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ error: 'Unable to complete login' });
  }
});

// ============ PROFILE MANAGEMENT ============

// ✅ Get current user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userPayload = {
      _id: user._id.toString(),
      id: user._id.toString(),
      username: user.username,
      displayName: user.displayName || user.username
    };
    
    res.json(userPayload);
  } catch (error) {
    console.error('❌ Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ✅ Update display name
router.put('/profile/name', auth, async (req, res) => {
  try {
    const { displayName } = req.body;
    if (!displayName || displayName.trim().length === 0) {
      return res.status(400).json({ error: 'Display name is required' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { displayName: displayName.trim() },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // ✅ Update JWT token with new display name
    const newToken = jwt.sign(
      { id: user._id, username: user.username, displayName: user.displayName },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    const userPayload = {
      _id: user._id.toString(),
      id: user._id.toString(),
      username: user.username,
      displayName: user.displayName
    };
    
    res.json({ 
      token: newToken, 
      user: userPayload 
    });
  } catch (error) {
    console.error('❌ Update name error:', error);
    res.status(500).json({ error: 'Failed to update display name' });
  }
});

// ✅ Change password
router.put('/profile/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // ✅ Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    
    // ✅ Update password
    user.password = newPassword;
    await user.save();
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('❌ Change password error:', error);
    res.status(500).json({ error: 'Failed to update password' });
  }
});

module.exports = router;
