const express = require('express');
const { body } = require('express-validator');
const { auth } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');
const db = require('../config/database');

const router = express.Router();

// Get student profile
router.get('/', auth, async (req, res) => {
  try {
    const [profile] = await db.execute(
      'SELECT * FROM student_profiles WHERE user_id = ?',
      [req.user.id]
    );
    
    if (profile.length === 0) {
      return res.json({ qualifications: [] });
    }
    
    const profileData = profile[0];
    profileData.qualifications = profileData.qualifications ? 
      JSON.parse(profileData.qualifications) : [];
    
    res.json(profileData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update student profile
router.put('/', [
  auth,
  body('qualifications').isArray().withMessage('Qualifications must be an array'),
  handleValidationErrors
], async (req, res) => {
  try {
    const { qualifications, phone, address, date_of_birth } = req.body;
    
    const [existing] = await db.execute(
      'SELECT id FROM student_profiles WHERE user_id = ?',
      [req.user.id]
    );
    
    const profileData = {
      qualifications: JSON.stringify(qualifications || []),
      phone: phone || null,
      address: address || null,
      date_of_birth: date_of_birth || null
    };
    
    if (existing.length === 0) {
      await db.execute(
        'INSERT INTO student_profiles (user_id, qualifications, phone, address, date_of_birth) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, profileData.qualifications, profileData.phone, profileData.address, profileData.date_of_birth]
      );
    } else {
      await db.execute(
        'UPDATE student_profiles SET qualifications = ?, phone = ?, address = ?, date_of_birth = ? WHERE user_id = ?',
        [profileData.qualifications, profileData.phone, profileData.address, profileData.date_of_birth, req.user.id]
      );
    }
    
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;