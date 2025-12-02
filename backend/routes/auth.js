const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Institute = require('../models/Institute');
const EmailVerification = require('../models/EmailVerification');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['student', 'institute']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, role, instituteName, location, contactEmail, phone, description } = req.body;

    // Check if user exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create user
    const userId = await User.create({ name, email, password, role });
    
    // Create email verification token
    const verificationToken = await EmailVerification.create(userId);
    
    // If registering as institute, create institute record
    let instituteData = null;
    if (role === 'institute') {
      const instituteId = await Institute.create({
        name: instituteName || name,
        description: description || '',
        location: location || '',
        contact_email: contactEmail || email,
        phone: phone || '',
        user_id: userId
      });
      instituteData = await Institute.findById(instituteId);
    }
    
    console.log(`Email verification link: http://localhost:3000/verify-email/${verificationToken}`);

    res.status(201).json({
      message: 'User registered successfully. Please check your email for verification link.',
      requiresVerification: true,
      user: { 
        id: userId, 
        name, 
        email, 
        role,
        email_verified: false,
        ...(instituteData && { institute: instituteData })
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').exists().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await User.verifyPassword(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }



    // Generate token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Get additional data based on role
    let additionalData = {};
    if (user.role === 'institute') {
      const institute = await Institute.findByUserId(user.id);
      additionalData.institute = institute;
    }

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        ...additionalData
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const { password, ...userWithoutPassword } = req.user;
    
    let additionalData = {};
    if (req.user.role === 'institute') {
      const institute = await Institute.findByUserId(req.user.id);
      additionalData.institute = institute;
    }

    res.json({
      user: {
        ...userWithoutPassword,
        ...additionalData
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, phone, address, date_of_birth, gender } = req.body;
    const userId = req.user.id;

    await User.update(userId, {
      name,
      phone,
      address,
      date_of_birth,
      gender
    });

    const updatedUser = await User.findById(userId);
    const { password, ...userWithoutPassword } = updatedUser;

    res.json({ 
      message: 'Profile updated successfully', 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Verify email
router.get('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    const userId = await EmailVerification.verify(token);
    
    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;