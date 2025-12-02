const express = require('express');
const { body, validationResult } = require('express-validator');
const Institute = require('../models/Institute');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all approved institutes
router.get('/', async (req, res) => {
  try {
    const institutes = await Institute.findAll();
    res.json(institutes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get institute by ID
router.get('/:id', async (req, res) => {
  try {
    const institute = await Institute.findById(req.params.id);
    if (!institute) {
      return res.status(404).json({ error: 'Institute not found' });
    }
    res.json(institute);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create institute (admin creates with user account)
router.post('/', [
  auth,
  authorize('admin'),
  body('admin_name').trim().isLength({ min: 2 }).withMessage('Admin name is required'),
  body('admin_email').isEmail().withMessage('Valid admin email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').trim().isLength({ min: 2 }).withMessage('Institute name is required'),
  body('location').trim().isLength({ min: 2 }).withMessage('Location is required'),
  body('contact_email').isEmail().withMessage('Valid contact email is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { admin_name, admin_email, password, name, description, location, contact_email, phone } = req.body;

    // Check if admin email already exists
    const existingUser = await User.findByEmail(admin_email);
    if (existingUser) {
      return res.status(400).json({ error: 'Admin email already exists' });
    }

    // Create admin user
    const userId = await User.create({
      name: admin_name,
      email: admin_email,
      password,
      role: 'institute'
    });

    // Create institute
    const instituteId = await Institute.create({
      name,
      description: description || '',
      location,
      contact_email,
      phone: phone || '',
      user_id: userId,
      is_approved: true
    });

    const institute = await Institute.findById(instituteId);

    res.status(201).json({
      message: 'Institute and admin account created successfully',
      institute
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update institute
router.put('/:id', [
  auth,
  authorize('institute', 'admin'),
  body('name').optional().trim().isLength({ min: 2 }),
  body('location').optional().trim().isLength({ min: 2 }),
  body('contact_email').optional().isEmail(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const institute = await Institute.findById(req.params.id);
    if (!institute) {
      return res.status(404).json({ error: 'Institute not found' });
    }

    // Check ownership for institute users
    if (req.user.role === 'institute' && institute.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await Institute.update(req.params.id, req.body);
    const updatedInstitute = await Institute.findById(req.params.id);

    res.json({
      message: 'Institute updated successfully',
      institute: updatedInstitute
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve institute (admin only)
router.patch('/:id/approve', [auth, authorize('admin')], async (req, res) => {
  try {
    const institute = await Institute.findById(req.params.id);
    if (!institute) {
      return res.status(404).json({ error: 'Institute not found' });
    }

    await Institute.approve(req.params.id);

    res.json({ message: 'Institute approved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get pending institutes (admin only)
router.get('/admin/pending', [auth, authorize('admin')], async (req, res) => {
  try {
    const institutes = await Institute.getPending();
    res.json(institutes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create institute with admin (admin only)
router.post('/admin/create', [
  auth,
  authorize('admin'),
  body('name').trim().isLength({ min: 2 }).withMessage('Institute name is required'),
  body('location').trim().isLength({ min: 2 }).withMessage('Location is required'),
  body('contact_email').isEmail().withMessage('Valid contact email is required'),
  body('admin_name').trim().isLength({ min: 2 }).withMessage('Admin name is required'),
  body('admin_email').isEmail().withMessage('Valid admin email is required'),
  body('admin_password').isLength({ min: 6 }).withMessage('Admin password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { admin_name, admin_email, admin_password, ...instituteData } = req.body;

    // Check if admin email already exists
    const existingUser = await User.findByEmail(admin_email);
    if (existingUser) {
      return res.status(400).json({ error: 'Admin email already exists' });
    }

    // Create admin user for institute
    const adminUserId = await User.create({
      name: admin_name,
      email: admin_email,
      password: admin_password,
      role: 'institute'
    });

    // Create institute with admin user
    const finalInstituteData = {
      ...instituteData,
      user_id: adminUserId,
      is_approved: true
    };

    const instituteId = await Institute.create(finalInstituteData);
    const institute = await Institute.findById(instituteId);

    res.status(201).json({
      message: 'Institute and admin account created successfully',
      institute,
      admin: {
        name: admin_name,
        email: admin_email,
        role: 'institute'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;