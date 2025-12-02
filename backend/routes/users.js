const express = require('express');
const User = require('../models/User');
const Institute = require('../models/Institute');
const Course = require('../models/Course');
const Application = require('../models/Application');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get dashboard stats
router.get('/stats', auth, async (req, res) => {
  try {
    let stats = {};

    if (req.user.role === 'admin') {
      const userStats = await User.getStats();
      const instituteStats = await Institute.getStats();
      const courseStats = await Course.getStats();
      const applicationStats = await Application.getStats();

      stats = {
        users: userStats,
        institutes: instituteStats,
        courses: courseStats,
        applications: applicationStats
      };
    } else if (req.user.role === 'institute') {
      const institute = await Institute.findByUserId(req.user.id);
      if (institute) {
        const applications = await Application.findByInstituteId(institute.id);
        const courses = await Course.findByInstituteId(institute.id);
        
        stats = {
          applications: {
            total: applications.length,
            pending: applications.filter(app => app.status === 'pending').length,
            approved: applications.filter(app => app.status === 'approved').length,
            rejected: applications.filter(app => app.status === 'rejected').length
          },
          courses: {
            total: courses.length
          }
        };
      }
    } else if (req.user.role === 'student') {
      const applications = await Application.findByUserId(req.user.id);
      
      stats = {
        applications: {
          total: applications.length,
          pending: applications.filter(app => app.status === 'pending').length,
          approved: applications.filter(app => app.status === 'approved').length,
          rejected: applications.filter(app => app.status === 'rejected').length
        }
      };
    }

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;