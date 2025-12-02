const bcrypt = require('bcryptjs');
const db = require('../config/database');

async function seedAdmin() {
  try {
    // Check if admin exists
    const [existing] = await db.execute('SELECT id FROM users WHERE role = "admin" LIMIT 1');
    
    if (existing.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      
      await db.execute(
        'INSERT INTO users (name, email, password, role, email_verified_at) VALUES (?, ?, ?, ?, ?)',
        ['System Administrator', 'admin@careerpath.ls', hashedPassword, 'admin', new Date()]
      );
      
      console.log('Admin user created successfully');
      console.log('Email: admin@careerpath.ls');
      console.log('Password: admin123');
    } else {
      console.log('Admin user already exists');
    }
  } catch (error) {
    console.error('Error seeding admin:', error);
  }
}

if (require.main === module) {
  seedAdmin().then(() => process.exit(0));
}

module.exports = seedAdmin;