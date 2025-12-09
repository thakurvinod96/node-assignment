// routes/todoRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  getTodoById
} = require('../services/todoService');

// All routes here require auth
router.use(authMiddleware);

// GET /api/todos?page=&limit=
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);

    const result = await listTodos({
      userId: req.user.id,
      page,
      limit,
      timezoneOffset: req.timezoneOffset
    });

    res.json(result);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/todos/:id
router.get('/:id', async (req, res) => {
  try {
    const todo = await getTodoById({
      userId: req.user.id,
      todoId: req.params.id,
      timezoneOffset: req.timezoneOffset
    });

    res.json(todo);
  } catch (err) {
    console.error(err.message);
    res.status(404).json({ message: err.message });
  }
});

// POST /api/todos
// body: { title, valid_date (UTC ISO string) }
router.post('/', async (req, res) => {
  try {
    const { title, valid_date } = req.body;
    if (!title || !valid_date) {
      return res.status(400).json({ message: 'title and valid_date are required' });
    }

    const todo = await createTodo({
      userId: req.user.id,
      title,
      valid_date
    });

    res.status(201).json(todo);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/todos/:id
router.put('/:id', async (req, res) => {
  try {
    const { title, valid_date } = req.body;

    const todo = await updateTodo({
      userId: req.user.id,
      todoId: req.params.id,
      title,
      valid_date
    });

    res.json(todo);
  } catch (err) {
    console.error(err.message);
    res.status(404).json({ message: err.message });
  }
});

// DELETE /api/todos/:id
router.delete('/:id', async (req, res) => {
  try {
    const todo = await deleteTodo({
      userId: req.user.id,
      todoId: req.params.id
    });

    res.json({ message: 'Todo deleted', todo });
  } catch (err) {
    console.error(err.message);
    res.status(404).json({ message: err.message });
  }
});

module.exports = router;
