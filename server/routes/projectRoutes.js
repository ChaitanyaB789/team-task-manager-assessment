const express = require('express');
const Project = require('../models/Project');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, description, members } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name is required' });

    const project = await Project.create({
      name,
      description,
      createdBy: req.user._id,
      members: members || []
    });

    const populated = await project.populate('members', 'name email role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Project creation failed', error: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'Admin'
      ? { createdBy: req.user._id }
      : { members: req.user._id };

    const projects = await Project.find(query)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch projects', error: error.message });
  }
});

router.put('/:id/members', protect, adminOnly, async (req, res) => {
  try {
    const { members } = req.body;
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { members: members || [] },
      { new: true }
    ).populate('members', 'name email role');

    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update members', error: error.message });
  }
});

module.exports = router;
