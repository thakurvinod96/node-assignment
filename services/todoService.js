// services/todoService.js
const Todo = require('../models/Todo');
const { redisClient } = require('../config/redis');
const { todoSubject } = require('../observers/todoSubject');
const { cacheObserver } = require('../observers/cacheObserver');
const { paginateArray } = require('../utils/pagination');
const { convertDateWithOffset } = require('../utils/timezone');


todoSubject.attach(cacheObserver);

const userTodosKey = (userId) => `todos:${userId}`;


async function getUserTodosFromCacheOrDB(userId) {
  const key = userTodosKey(userId);

  const cached = await redisClient.get(key);
  if (cached) {
    return JSON.parse(cached);
  }

  const todos = await Todo.find({ user: userId }).sort({ createdAt: -1 }).lean();
  await redisClient.set(key, JSON.stringify(todos));
  return todos;
}


async function listTodos({ userId, page = 1, limit = 10, timezoneOffset = 0 }) {
  const todos = await getUserTodosFromCacheOrDB(userId);

  // pagination
  const paged = paginateArray(todos, page, limit);

  // convert dates according to timezone
  const convertedData = paged.data.map((todo) => ({
    ...todo,
    createdAtLocal: convertDateWithOffset(todo.createdAt, timezoneOffset),
    valid_dateLocal: convertDateWithOffset(todo.valid_date, timezoneOffset)
  }));

  return {
    ...paged,
    data: convertedData
  };
}

async function createTodo({ userId, title, valid_date }) {
  const todo = await Todo.create({
    user: userId,
    title,
    valid_date: new Date(valid_date) 
  });


  await todoSubject.notify('created', { userId });

  return todo;
}

async function updateTodo({ userId, todoId, title, valid_date }) {
  const todo = await Todo.findOne({ _id: todoId, user: userId });
  if (!todo) {
    throw new Error('Todo not found');
  }

  if (title !== undefined) todo.title = title;
  if (valid_date !== undefined) todo.valid_date = new Date(valid_date);

  await todo.save();

  await todoSubject.notify('updated', { userId });

  return todo;
}

async function deleteTodo({ userId, todoId }) {
  const todo = await Todo.findOneAndDelete({ _id: todoId, user: userId });
  if (!todo) {
    throw new Error('Todo not found');
  }

  await todoSubject.notify('deleted', { userId });

  return todo;
}

async function getTodoById({ userId, todoId, timezoneOffset = 0 }) {
  const todo = await Todo.findOne({ _id: todoId, user: userId }).lean();
  if (!todo) {
    throw new Error('Todo not found');
  }

  return {
    ...todo,
    createdAtLocal: convertDateWithOffset(todo.createdAt, timezoneOffset),
    valid_dateLocal: convertDateWithOffset(todo.valid_date, timezoneOffset)
  };
}

module.exports = {
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  getTodoById
};
