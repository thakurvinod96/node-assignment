// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { signup, login } = require('../services/authService');

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { username, password, image } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'username and password are required' });
    }

    const user = await signup({ username, password, image });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        username: user.username,
        image: user.image
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'username and password are required' });
    }

    const { user, token } = await login({ username, password });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        image: user.image
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(401).json({ message: err.message });
  }
});

module.exports = router;
