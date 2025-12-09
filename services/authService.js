// services/authService.js
const User = require('../models/User');
const { createTokenForUser, invalidateUserToken } = require('../config/jwt');

async function signup({ username, password, image }) {
  const existing = await User.findOne({ username });
  if (existing) {
    throw new Error('Username already taken');
  }

  const user = new User({ username, password, image });
  await user.save();
  return user;
}

async function login({ username, password }) {
  const user = await User.findOne({ username });
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  // Invalidate old token for this user (if any)
  await invalidateUserToken(user._id.toString());

  // Create new token and store new key in Redis
  const token = await createTokenForUser(user);

  return { user, token };
}

module.exports = {
  signup,
  login
};
