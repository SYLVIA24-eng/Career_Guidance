const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const Institute = require('../models/Institute');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all courses
router.get('/', async (req, res) => {
  try {
    const courses = await Course.findAll();
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get courses by institute
router.get('/institute/:instituteId', async (req, res) => {
  try {
    const courses = await Course.findByInstituteId(req.params.instituteId);
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create course (institute and admin)
router.post('/', [
  auth,
  authorize('institute', 'admin'),
  body('name').trim().isLength({ min: 2 }).withMessage('Course name must be at least 2 characters'),
  body('duration').trim().isLength({ min: 1 }).withMessage('Duration is required'),
  body('fee').isNumeric().withMessage('Fee must be a number'),
  body('faculty_id').isInt().withMessage('Faculty ID is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // For institute users, verify ownership
    if (req.user.role === 'institute') {
      const institute = await Institute.findByUserId(req.user.id);
      if (!institute) {
        return res.status(403).json({ error: 'Institute profile not found' });
      }
    }

    const courseId = await Course.create(req.body);
    const course = await Course.findById(courseId);

    res.status(201).json({
      message: 'Course created successfully',
      course
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update course
router.put('/:id', [
  auth,
  authorize('institute', 'admin'),
  body('name').optional().trim().isLength({ min: 2 }),
  body('duration').optional().trim().isLength({ min: 1 }),
  body('fee').optional().isNumeric(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check ownership for institute users
    if (req.user.role === 'institute') {
      const institute = await Institute.findByUserId(req.user.id);
      if (!institute || course.institute_id !== institute.id) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    await Course.update(req.params.id, req.body);
    const updatedCourse = await Course.findById(req.params.id);

    res.json({
      message: 'Course updated successfully',
      course: updatedCourse
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete course
router.delete('/:id', [auth, authorize('institute', 'admin')], async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check ownership for institute users
    if (req.user.role === 'institute') {
      const institute = await Institute.findByUserId(req.user.id);
      if (!institute || course.institute_id !== institute.id) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    await Course.delete(req.params.id);

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;