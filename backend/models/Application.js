const db = require('../config/database');

class Application {
  static async create(applicationData) {
    const { user_id, course_id, motivation_letter, documents } = applicationData;
    
    const [result] = await db.execute(
      'INSERT INTO applications (user_id, course_id, motivation_letter, documents) VALUES (?, ?, ?, ?)',
      [user_id, course_id, motivation_letter, JSON.stringify(documents)]
    );
    
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await db.execute(`
      SELECT a.*, u.name as student_name, u.email as student_email,
             c.name as course_name, i.name as institute_name
      FROM applications a 
      JOIN users u ON a.user_id = u.id 
      JOIN courses c ON a.course_id = c.id 
      JOIN faculties f ON c.faculty_id = f.id 
      JOIN institutes i ON f.institute_id = i.id 
      ORDER BY a.created_at DESC
    `);
    
    return rows.map(row => {
      let documents = [];
      try {
        documents = row.documents ? JSON.parse(row.documents) : [];
      } catch (e) {
        documents = [];
      }
      return { ...row, documents };
    });
  }

  static async findByUserId(userId) {
    const [rows] = await db.execute(`
      SELECT a.*, c.name as course_name, i.name as institute_name, f.name as faculty_name
      FROM applications a 
      JOIN courses c ON a.course_id = c.id 
      JOIN faculties f ON c.faculty_id = f.id 
      JOIN institutes i ON f.institute_id = i.id 
      WHERE a.user_id = ?
      ORDER BY a.created_at DESC
    `, [userId]);
    
    return rows.map(row => {
      let documents = [];
      try {
        documents = row.documents ? JSON.parse(row.documents) : [];
      } catch (e) {
        documents = [];
      }
      return { ...row, documents };
    });
  }

  static async findByInstituteId(instituteId) {
    const [rows] = await db.execute(`
      SELECT a.*, u.name as student_name, u.email as student_email,
             c.name as course_name, f.name as faculty_name
      FROM applications a 
      JOIN users u ON a.user_id = u.id 
      JOIN courses c ON a.course_id = c.id 
      JOIN faculties f ON c.faculty_id = f.id 
      WHERE f.institute_id = ?
      ORDER BY a.created_at DESC
    `, [instituteId]);
    
    return rows.map(row => {
      let documents = [];
      try {
        documents = row.documents ? JSON.parse(row.documents) : [];
      } catch (e) {
        documents = [];
      }
      return { ...row, documents };
    });
  }

  static async updateStatus(id, status) {
    await db.execute(
      'UPDATE applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );
  }

  static async checkDuplicate(userId, courseId) {
    const [rows] = await db.execute(
      'SELECT id FROM applications WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );
    return rows.length > 0;
  }

  static async countByUserAndInstitute(userId, instituteId) {
    const [rows] = await db.execute(`
      SELECT COUNT(*) as count 
      FROM applications a 
      JOIN courses c ON a.course_id = c.id 
      JOIN faculties f ON c.faculty_id = f.id 
      WHERE a.user_id = ? AND f.institute_id = ?
    `, [userId, instituteId]);
    
    return rows[0].count;
  }

  static async getStats() {
    const [total] = await db.execute('SELECT COUNT(*) as count FROM applications');
    const [pending] = await db.execute('SELECT COUNT(*) as count FROM applications WHERE status = "pending"');
    const [approved] = await db.execute('SELECT COUNT(*) as count FROM applications WHERE status = "approved"');
    
    return {
      total: total[0].count,
      pending: pending[0].count,
      approved: approved[0].count
    };
  }
}

module.exports = Application;