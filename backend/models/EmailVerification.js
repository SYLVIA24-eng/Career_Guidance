const crypto = require('crypto');
const db = require('../config/database');

class EmailVerification {
  static generateToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  static async create(userId) {
    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    
    await db.execute(
      'INSERT INTO email_verifications (user_id, token, expires_at) VALUES (?, ?, ?)',
      [userId, token, expiresAt]
    );
    
    return token;
  }

  static async verify(token) {
    const [rows] = await db.execute(
      'SELECT user_id FROM email_verifications WHERE token = ? AND expires_at > NOW()',
      [token]
    );
    
    if (rows.length === 0) {
      throw new Error('Invalid or expired verification token');
    }
    
    const userId = rows[0].user_id;
    
    await db.execute('UPDATE users SET email_verified_at = NOW() WHERE id = ?', [userId]);
    await db.execute('DELETE FROM email_verifications WHERE token = ?', [token]);
    
    return userId;
  }
}

module.exports = EmailVerification;