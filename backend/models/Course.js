const db = require('../config/database');

class Course {
  static async create(courseData) {
    const { name, description, duration, fee, requirements, entry_requirements, qualification_requirements, faculty_id, available_slots } = courseData;
    
    const [result] = await db.execute(
      'INSERT INTO courses (name, description, duration, fee, requirements, entry_requirements, qualification_requirements, faculty_id, available_slots) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        name || '',
        description || '',
        duration || '',
        fee || 0,
        requirements ? JSON.stringify(requirements) : '[]',
        entry_requirements || '',
        qualification_requirements || '',
        faculty_id,
        available_slots || 0
      ]
    );
    
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await db.execute(`
      SELECT c.*, f.name as faculty_name, i.name as institute_name, i.id as institute_id
      FROM courses c 
      JOIN faculties f ON c.faculty_id = f.id 
      JOIN institutes i ON f.institute_id = i.id 
      WHERE c.is_active = TRUE AND i.is_approved = TRUE
      ORDER BY c.created_at DESC
    `);
    
    return rows.map(row => {
      let requirements = [];
      try {
        requirements = row.requirements ? 
          (typeof row.requirements === 'string' ? JSON.parse(row.requirements) : row.requirements) : [];
      } catch (e) {
        requirements = [];
      }
      return { ...row, requirements };
    });
  }

  static async findById(id) {
    const [rows] = await db.execute(`
      SELECT c.*, f.name as faculty_name, i.name as institute_name, i.id as institute_id
      FROM courses c 
      JOIN faculties f ON c.faculty_id = f.id 
      JOIN institutes i ON f.institute_id = i.id 
      WHERE c.id = ?
    `, [id]);
    
    if (rows[0]) {
      try {
        rows[0].requirements = rows[0].requirements ? 
          (typeof rows[0].requirements === 'string' ? JSON.parse(rows[0].requirements) : rows[0].requirements) : [];
      } catch (e) {
        rows[0].requirements = [];
      }
    }
    
    return rows[0];
  }

  static async findByInstituteId(instituteId) {
    const [rows] = await db.execute(`
      SELECT c.*, f.name as faculty_name
      FROM courses c 
      JOIN faculties f ON c.faculty_id = f.id 
      WHERE f.institute_id = ? AND c.is_active = TRUE
      ORDER BY c.created_at DESC
    `, [instituteId]);
    
    return rows.map(row => {
      let requirements = [];
      try {
        requirements = row.requirements ? 
          (typeof row.requirements === 'string' ? JSON.parse(row.requirements) : row.requirements) : [];
      } catch (e) {
        requirements = [];
      }
      return { ...row, requirements };
    });
  }

  static async update(id, courseData) {
    if (courseData.requirements) {
      courseData.requirements = JSON.stringify(courseData.requirements);
    }
    
    const fields = Object.keys(courseData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(courseData);
    
    await db.execute(
      `UPDATE courses SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );
  }

  static async delete(id) {
    await db.execute('UPDATE courses SET is_active = FALSE WHERE id = ?', [id]);
  }

  static async getStats() {
    const [total] = await db.execute('SELECT COUNT(*) as count FROM courses WHERE is_active = TRUE');
    
    return {
      total: total[0].count
    };
  }
}

module.exports = Course;