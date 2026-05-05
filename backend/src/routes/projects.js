const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/projects - List active (non-deleted) projects
router.get('/', async (req, res) => {
  try {
    const projects = await db('projects').whereNull('deleted_at').orderBy('created_at', 'desc');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/archived - List soft-deleted projects
router.get('/archived', async (req, res) => {
  try {
    const projects = await db('projects').whereNotNull('deleted_at').orderBy('deleted_at', 'desc');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/:id - Get a single project
router.get('/:id', async (req, res) => {
  try {
    const project = await db('projects').where({ id: req.params.id }).first();
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects - Create a new project
router.post('/', async (req, res) => {
  try {
    const { name, description, status } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });
    const [id] = await db('projects').insert({ name, description, status });
    const project = await db('projects').where({ id }).first();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/projects/:id - Update a project
router.put('/:id', async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const updated = await db('projects')
      .where({ id: req.params.id })
      .whereNull('deleted_at')
      .update({ name, description, status, updated_at: db.fn.now() });
    if (!updated) return res.status(404).json({ error: 'Project not found or already archived' });
    const project = await db('projects').where({ id: req.params.id }).first();
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/projects/:id - Soft delete a project
router.delete('/:id', async (req, res) => {
  try {
    const updated = await db('projects')
      .where({ id: req.params.id })
      .whereNull('deleted_at')
      .update({ deleted_at: db.fn.now() });
    if (!updated) return res.status(404).json({ error: 'Project not found or already archived' });
    res.json({ message: 'Project archived successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects/:id/restore - Restore a soft-deleted project
router.post('/:id/restore', async (req, res) => {
  try {
    const updated = await db('projects')
      .where({ id: req.params.id })
      .whereNotNull('deleted_at')
      .update({ deleted_at: null, updated_at: db.fn.now() });
    if (!updated) return res.status(404).json({ error: 'Project not found or not archived' });
    const project = await db('projects').where({ id: req.params.id }).first();
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
