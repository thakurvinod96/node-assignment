// observers/cacheObserver.js
const Todo = require('../models/Todo');
const { redisClient } = require('../config/redis');

class CacheObserver {
  // eventType: 'created' | 'updated' | 'deleted'
  async update(eventType, data) {
    const { userId } = data;

    // Whenever todo changes, refresh user's todo cache
    try {
      const todos = await Todo.find({ user: userId }).sort({ createdAt: -1 }).lean();
      await redisClient.set(this._userTodosKey(userId), JSON.stringify(todos));
    } catch (err) {
      console.error('CacheObserver error:', err.message);
    }
  }

  _userTodosKey(userId) {
    return `todos:${userId}`;
  }
}

const cacheObserver = new CacheObserver();

module.exports = { cacheObserver };
