// middleware/authMiddleware.js
const { verifyToken } = require('../config/jwt');

module.exports = async function (req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing or invalid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = await verifyToken(token);
    // attach user info to request
    req.user = {
      id: payload.sub,
      username: payload.username
    };
    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
