// config/jwt.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { redisClient } = require('./redis');

// Redis key pattern for per-user JWT secret
const getUserSecretKey = (userId) => `user:${userId}:tokenKey`;

// Create token with unique key and store key in Redis
async function createTokenForUser(user) {
  const userId = user._id.toString();

  // unique key per-login
  const uniqueKey = crypto.randomBytes(32).toString('hex');

  const payload = {
    sub: userId,
    username: user.username
  };

  // store the unique key in Redis
  await redisClient.set(getUserSecretKey(userId), uniqueKey);

  // sign token with that unique key
  const token = jwt.sign(payload, uniqueKey, {
    expiresIn: '1h' // can tune as needed
  });

  return token;
}

// Verify token using key from Redis.
// Old token becomes invalid when Redis key is overridden on new login.
async function verifyToken(token) {
  try {
    // Decode first to get userId (sub)
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.sub) {
      throw new Error('Invalid token');
    }

    const userId = decoded.sub;
    const uniqueKey = await redisClient.get(getUserSecretKey(userId));
    if (!uniqueKey) {
      throw new Error('No active session for this user');
    }

    // Now verify signature using key from Redis
    const verifiedPayload = jwt.verify(token, uniqueKey);
    return verifiedPayload;
  } catch (err) {
    throw err;
  }
}

// Invalidate user (clear Redis key)
async function invalidateUserToken(userId) {
  await redisClient.del(getUserSecretKey(userId));
}

module.exports = {
  createTokenForUser,
  verifyToken,
  invalidateUserToken
};
