// models/Todo.js
const mongoose = require('mongoose');

const TodoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    valid_date: {
      type: Date, // stored in UTC
      required: true
    }
  },
  { timestamps: true } // adds createdAt, updatedAt (in UTC)
);

module.exports = mongoose.model('Todo', TodoSchema);
