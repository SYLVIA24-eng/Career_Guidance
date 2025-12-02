const db = require('../config/database');

class Faculty {
  static async create(facultyData) {
    const { name, description, institute_id } = facultyData;
    
    const [result] = await db.execute(
      'INSERT INTO faculties (name, description, institute_id) VALUES (?, ?, ?)',
      [name, description, institute_id]
    );
    
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await db.execute(`
      SELECT f.*, i.name as institute_name 
      FROM faculties f 
      JOIN institutes i ON f.institute_id = i.id 
      WHERE i.is_approved = TRUE
      ORDER BY f.created_at DESC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.execute(`
      SELECT f.*, i.name as institute_name 
      FROM faculties f 
      JOIN institutes i ON f.institute_id = i.id 
      WHERE f.id = ?
    `, [id]);
    return rows[0];
  }

  static async findByInstituteId(instituteId) {
    const [rows] = await db.execute(
      'SELECT * FROM faculties WHERE institute_id = ? ORDER BY created_at DESC',
      [instituteId]
    );
    return rows;
  }

  static async update(id, facultyData) {
    const fields = Object.keys(facultyData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(facultyData);
    
    await db.execute(
      `UPDATE faculties SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );
  }

  static async delete(id) {
    await db.execute('DELETE FROM faculties WHERE id = ?', [id]);
  }
}

module.exports = Faculty;