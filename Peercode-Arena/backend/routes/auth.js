const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

const getSecret = () => process.env.JWT_SECRET || 'fallback_secret_change_in_production';

const generateTokens = (id) => {
  const accessToken = jwt.sign(
    { id, type: 'access' },
    getSecret(),
    { expiresIn: '7d' }
  );
  const refreshToken = jwt.sign(
    { id, type: 'refresh' },
    getSecret(),
    { expiresIn: '30d' }
  );
  return { accessToken, refreshToken };
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password)
      return res.status(400).json({ message: 'All fields are required' });
    if (username.trim().length < 3)
      return res.status(400).json({ message: 'Username must be at least 3 characters' });
    if (username.trim().length > 20)
      return res.status(400).json({ message: 'Username must be under 20 characters' });
    if (!/^[a-zA-Z0-9_]+$/.test(username))
      return res.status(400).json({ message: 'Username can only contain letters, numbers, and underscores' });
    if (!isValidEmail(email))
      return res.status(400).json({ message: 'Please enter a valid email address' });
    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail)
      return res.status(400).json({ message: 'An account with this email already exists' });

    const existingUsername = await User.findOne({
      username: { $regex: new RegExp(`^${username.trim()}$`, 'i') }
    });
    if (existingUsername)
      return res.status(400).json({ message: 'This username is already taken' });

    const user = await User.create({
      username: username.trim(),
      email: email.toLowerCase(),
      password
    });

    const { accessToken, refreshToken } = generateTokens(user._id);
    res.status(201).json({ token: accessToken, refreshToken, user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });
    if (!isValidEmail(email))
      return res.status(400).json({ message: 'Please enter a valid email address' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ message: 'Invalid email or password' });

    const { accessToken, refreshToken } = generateTokens(user._id);
    res.json({ token: accessToken, refreshToken, user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken)
      return res.status(400).json({ message: 'Refresh token required' });

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, getSecret());
    } catch (err) {
      return res.status(401).json({ message: 'Refresh token expired or invalid. Please log in again.' });
    }

    // Accept tokens with type:'refresh' OR legacy tokens without type field
    if (decoded.type && decoded.type !== 'refresh') {
      return res.status(401).json({ message: 'Invalid token type' });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user)
      return res.status(401).json({ message: 'User not found' });

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);
    res.json({ token: accessToken, refreshToken: newRefreshToken, user });
  } catch (err) {
    console.error('Refresh error:', err);
    res.status(401).json({ message: 'Could not refresh token' });
  }
});

// POST /api/auth/verify - check if token is valid (used on page load)
router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.json({ valid: false });

    let decoded;
    try {
      decoded = jwt.verify(token, getSecret());
    } catch {
      return res.json({ valid: false });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.json({ valid: false });

    res.json({ valid: true, user });
  } catch {
    res.json({ valid: false });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  // JWT is stateless — client deletes the tokens
  // In production you'd add the token to a blacklist/redis here
  res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  res.json(req.user);
});

module.exports = router;
