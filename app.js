// app.js
require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const { redisClient } = require('./config/redis');

const authRoutes = require('./routes/authRoutes');
const todoRoutes = require('./routes/todoRoutes');
const timezoneMiddleware = require('./middleware/timezoneMiddleware');

const app = express();

// Connect DB & Redis
connectDB();
redisClient
  .connect()
  .then(() => console.log('Redis connected'))
  .catch((err) => console.error('Redis connection error', err));

// Body parser
app.use(express.json());

// Timezone middleware (for all /api calls)
app.use('/api', timezoneMiddleware);

// Routes with /api prefix
app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', worker: process.pid });
});

module.exports = app;
