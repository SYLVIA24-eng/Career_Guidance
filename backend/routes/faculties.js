const express = require('express');
const { body, validationResult } = require('express-validator');
const Faculty = require('../models/Faculty');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all faculties
router.get('/', async (req, res) => {
  try {
    const faculties = await Faculty.findAll();
    res.json(faculties);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get faculties by institute
router.get('/institute/:instituteId', async (req, res) => {
  try {
    const faculties = await Faculty.findByInstituteId(req.params.instituteId);
    res.json(faculties);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create faculty
router.post('/', [
  auth,
  authorize('admin', 'institute'),
  body('name').trim().isLength({ min: 2 }),
  body('institute_id').isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const facultyId = await Faculty.create(req.body);
    const faculty = await Faculty.findById(facultyId);
    res.status(201).json({ message: 'Faculty created successfully', faculty });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update faculty
router.put('/:id', [auth, authorize('admin', 'institute')], async (req, res) => {
  try {
    await Faculty.update(req.params.id, req.body);
    const faculty = await Faculty.findById(req.params.id);
    res.json({ message: 'Faculty updated successfully', faculty });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete faculty
router.delete('/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    await Faculty.delete(req.params.id);
    res.json({ message: 'Faculty deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;