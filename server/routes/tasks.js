const express = require('express');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// GET all tasks for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    let filter = { user: req.user._id };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET single task
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// CREATE task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, priority, dueDate, tags } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const task = new Task({
      user: req.user._id,
      title,
      description,
      priority,
      dueDate,
      tags: tags || []
    });

    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// UPDATE task
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET stats
router.get('/meta/stats', auth, async (req, res) => {
  try {
    const total = await Task.countDocuments({ user: req.user._id });
    const completed = await Task.countDocuments({ user: req.user._id, status: 'completed' });
    const inProgress = await Task.countDocuments({ user: req.user._id, status: 'in-progress' });
    const todo = await Task.countDocuments({ user: req.user._id, status: 'todo' });
    const urgent = await Task.countDocuments({ user: req.user._id, priority: 'urgent' });
    res.json({ total, completed, inProgress, todo, urgent });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
