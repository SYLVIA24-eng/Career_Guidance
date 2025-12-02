const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const Application = require('../models/Application');
const Course = require('../models/Course');
const Institute = require('../models/Institute');
const QualificationChecker = require('../models/QualificationChecker');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Get all applications (admin only)
router.get('/', [auth, authorize('admin')], async (req, res) => {
  try {
    const applications = await Application.findAll();
    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's applications
router.get('/my', [auth, authorize('student')], async (req, res) => {
  try {
    const applications = await Application.findByUserId(req.user.id);
    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get institute's applications
router.get('/institute', [auth, authorize('institute')], async (req, res) => {
  try {
    const institute = await Institute.findByUserId(req.user.id);
    if (!institute) {
      return res.status(404).json({ error: 'Institute not found' });
    }

    const applications = await Application.findByInstituteId(institute.id);
    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create application
router.post('/', [
  auth,
  authorize('student'),
  upload.fields([
    { name: 'id_copy', maxCount: 1 },
    { name: 'results_statement', maxCount: 1 }
  ]),
  body('course_id').isInt().withMessage('Course ID is required'),
  body('motivation_letter').trim().isLength({ min: 10 }).withMessage('Motivation letter must be at least 10 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { course_id, motivation_letter } = req.body;
    
    // Handle file uploads
    const documents = {};
    if (req.files) {
      if (req.files.id_copy) {
        documents.id_copy = req.files.id_copy[0].filename;
      }
      if (req.files.results_statement) {
        documents.results_statement = req.files.results_statement[0].filename;
      }
    }

    // Check if course exists
    const course = await Course.findById(course_id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // TODO: Re-enable admission checking after database is properly set up

    // Check qualifications
    const eligibility = await QualificationChecker.checkEligibility(req.user.id, course_id);
    if (!eligibility.eligible) {
      return res.status(400).json({ error: `Not eligible: ${eligibility.reason}` });
    }

    // Check for duplicate application
    const isDuplicate = await Application.checkDuplicate(req.user.id, course_id);
    if (isDuplicate) {
      return res.status(400).json({ error: 'You have already applied to this course' });
    }

    // Check institute application limit (max 2 per institute)
    const instituteApplicationCount = await Application.countByUserAndInstitute(req.user.id, course.institute_id);
    if (instituteApplicationCount >= 2) {
      return res.status(400).json({ error: 'Maximum 2 applications per institute allowed' });
    }

    // Check course capacity
    if (course.available_slots <= 0) {
      return res.status(400).json({ error: 'No available slots for this course' });
    }

    const applicationData = {
      user_id: req.user.id,
      course_id,
      motivation_letter,
      documents: JSON.stringify(documents)
    };

    const applicationId = await Application.create(applicationData);

    res.status(201).json({
      message: 'Application submitted successfully',
      application_id: applicationId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update application status
router.patch('/:id/status', [
  auth,
  authorize('institute', 'admin'),
  body('status').isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status } = req.body;

    // For institute users, verify they own the application
    if (req.user.role === 'institute') {
      const institute = await Institute.findByUserId(req.user.id);
      if (!institute) {
        return res.status(404).json({ error: 'Institute not found' });
      }

      const applications = await Application.findByInstituteId(institute.id);
      const application = applications.find(app => app.id == req.params.id);
      
      if (!application) {
        return res.status(404).json({ error: 'Application not found or access denied' });
      }
    }

    await Application.updateStatus(req.params.id, status);

    // If approved, update course capacity
    if (status === 'approved') {
      const [appData] = await db.execute(
        'SELECT course_id FROM applications WHERE id = ?',
        [req.params.id]
      );
      
      if (appData.length > 0) {
        // Decrease available slots
        await db.execute(
          'UPDATE courses SET available_slots = available_slots - 1 WHERE id = ? AND available_slots > 0',
          [appData[0].course_id]
        );
      }
    }

    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;