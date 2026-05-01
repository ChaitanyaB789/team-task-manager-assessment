const express = require('express');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, project, assignedTo, dueDate } = req.body;
    if (!title || !project || !assignedTo || !dueDate) {
      return res.status(400).json({ message: 'Title, project, assigned user and due date are required' });
    }

    const existingProject = await Project.findOne({ _id: project, createdBy: req.user._id });
    if (!existingProject) return res.status(404).json({ message: 'Project not found or not owned by you' });

    const task = await Task.create({ title, description, project, assignedTo, createdBy: req.user._id, dueDate });
    const populated = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Task creation failed', error: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'Admin'
      ? { createdBy: req.user._id }
      : { assignedTo: req.user._id };

    const tasks = await Task.find(query)
      .populate('project', 'name')
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
});

router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const query = req.user.role === 'Admin'
      ? { _id: req.params.id, createdBy: req.user._id }
      : { _id: req.params.id, assignedTo: req.user._id };

    const task = await Task.findOneAndUpdate(query, { status }, { new: true })
      .populate('project', 'name')
      .populate('assignedTo', 'name email role');

    if (!task) return res.status(404).json({ message: 'Task not found or access denied' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
});

router.get('/dashboard/summary', protect, async (req, res) => {
  try {
    const query = req.user.role === 'Admin' ? { createdBy: req.user._id } : { assignedTo: req.user._id };
    const tasks = await Task.find(query);
    const today = new Date();

    const summary = {
      totalTasks: tasks.length,
      pendingTasks: tasks.filter((task) => task.status === 'Pending').length,
      inProgressTasks: tasks.filter((task) => task.status === 'In Progress').length,
      completedTasks: tasks.filter((task) => task.status === 'Completed').length,
      overdueTasks: tasks.filter((task) => task.status !== 'Completed' && new Date(task.dueDate) < today).length
    };

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard summary', error: error.message });
  }
});

module.exports = router;
