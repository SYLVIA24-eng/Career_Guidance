const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const db = require('../config/database');

// Get student's enrolled courses
router.get('/', auth, async (req, res) => {
  try {
    const query = `
      SELECT 
        c.id,
        c.name,
        c.description,
        c.duration,
        'Undergraduate' as level,
        i.name as institute_name,
        f.name as faculty_name,
        a.status,
        a.created_at as enrolled_date
      FROM applications a
      JOIN courses c ON a.course_id = c.id
      JOIN faculties f ON c.faculty_id = f.id
      JOIN institutes i ON f.institute_id = i.id
      WHERE a.user_id = ? AND a.status = 'approved'
      ORDER BY a.created_at DESC
    `;
    
    const [courses] = await db.execute(query, [req.user.id]);
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get course progress/details
router.get('/:courseId', auth, async (req, res) => {
  try {
    const query = `
      SELECT 
        c.*,
        i.name as institute_name,
        f.name as faculty_name,
        a.status,
        a.created_at as enrolled_date
      FROM applications a
      JOIN courses c ON a.course_id = c.id
      JOIN faculties f ON c.faculty_id = f.id
      JOIN institutes i ON f.institute_id = i.id
      WHERE a.user_id = ? AND c.id = ? AND a.status = 'approved'
    `;
    
    const [course] = await db.execute(query, [req.user.id, req.params.courseId]);
    
    if (course.length === 0) {
      return res.status(404).json({ error: 'Course not found or not enrolled' });
    }
    
    res.json(course[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;