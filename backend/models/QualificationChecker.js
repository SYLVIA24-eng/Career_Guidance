const db = require('../config/database');

class QualificationChecker {
  static async checkEligibility(userId, courseId) {
    // Get course requirements
    const [courseRows] = await db.execute(
      'SELECT qualification_requirements, entry_requirements FROM courses WHERE id = ?',
      [courseId]
    );
    
    if (courseRows.length === 0) {
      throw new Error('Course not found');
    }
    
    const course = courseRows[0];
    
    // Get user qualifications
    const [userRows] = await db.execute(
      'SELECT qualifications FROM student_profiles WHERE user_id = ?',
      [userId]
    );
    
    // If no profile exists, create basic one
    if (userRows.length === 0) {
      await db.execute(
        'INSERT INTO student_profiles (user_id, qualifications) VALUES (?, ?)',
        [userId, JSON.stringify([])]
      );
      return { eligible: false, reason: 'No qualifications on record' };
    }
    
    let userQualifications = [];
    try {
      userQualifications = userRows[0].qualifications ? 
        JSON.parse(userRows[0].qualifications) : [];
    } catch (e) {
      userQualifications = [];
    }
    
    // Basic qualification check
    if (!course.qualification_requirements) {
      return { eligible: true };
    }
    
    const requiredQuals = course.qualification_requirements.toLowerCase();
    const hasMatric = userQualifications.some(q => 
      q.toLowerCase().includes('matric') || 
      q.toLowerCase().includes('grade 12') ||
      q.toLowerCase().includes('high school')
    );
    
    if (requiredQuals.includes('matric') && !hasMatric) {
      return { eligible: false, reason: 'Matric certificate required' };
    }
    
    return { eligible: true };
  }
}

module.exports = QualificationChecker;