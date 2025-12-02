const db = require('../config/database');

class Institute {
  static async create(instituteData) {
    const { name, description, location, contact_email, phone, user_id } = instituteData;
    
    const [result] = await db.execute(
      'INSERT INTO institutes (name, description, location, contact_email, phone, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description, location, contact_email, phone, user_id]
    );
    
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await db.execute(`
      SELECT i.*, u.name as user_name, u.email as user_email 
      FROM institutes i 
      JOIN users u ON i.user_id = u.id 
      WHERE i.is_approved = TRUE
      ORDER BY i.created_at DESC
    `);
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.execute(`
      SELECT i.*, u.name as user_name, u.email as user_email 
      FROM institutes i 
      JOIN users u ON i.user_id = u.id 
      WHERE i.id = ?
    `, [id]);
    return rows[0];
  }

  static async findByUserId(userId) {
    const [rows] = await db.execute('SELECT * FROM institutes WHERE user_id = ?', [userId]);
    return rows[0];
  }

  static async update(id, instituteData) {
    const fields = Object.keys(instituteData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(instituteData);
    
    await db.execute(
      `UPDATE institutes SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );
  }

  static async approve(id) {
    await db.execute('UPDATE institutes SET is_approved = TRUE WHERE id = ?', [id]);
  }

  static async getPending() {
    const [rows] = await db.execute(`
      SELECT i.*, u.name as user_name, u.email as user_email 
      FROM institutes i 
      JOIN users u ON i.user_id = u.id 
      WHERE i.is_approved = FALSE
      ORDER BY i.created_at DESC
    `);
    return rows;
  }

  static async getStats() {
    const [total] = await db.execute('SELECT COUNT(*) as count FROM institutes WHERE is_approved = TRUE');
    const [pending] = await db.execute('SELECT COUNT(*) as count FROM institutes WHERE is_approved = FALSE');
    
    return {
      total: total[0].count,
      pending: pending[0].count
    };
  }
}

module.exports = Institute;