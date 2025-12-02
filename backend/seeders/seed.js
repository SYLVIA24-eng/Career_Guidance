const db = require('../config/database');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  try {
    console.log('Seeding database...');

    // Create admin user
    const adminPassword = await bcrypt.hash('password', 12);
    await db.execute(
      'INSERT IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [1, 'Admin User', 'admin@careerpath.ls', adminPassword, 'admin']
    );

    // Create institute user
    const institutePassword = await bcrypt.hash('password', 12);
    await db.execute(
      'INSERT IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [2, 'Limkokwing University', 'info@limkokwing.ac.ls', institutePassword, 'institute']
    );

    // Create student user
    const studentPassword = await bcrypt.hash('password', 12);
    await db.execute(
      'INSERT IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [3, 'John Doe', 'student1@example.com', studentPassword, 'student']
    );

    // Create institute profile
    await db.execute(
      'INSERT IGNORE INTO institutes (id, name, description, location, contact_email, phone, user_id, is_approved) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [1, 'Limkokwing University of Creative Technology', 'Leading university in creative technology and innovation', 'Maseru, Lesotho', 'info@limkokwing.ac.ls', '+266 2231-7291', 2, true]
    );

    // Create faculties
    await db.execute(
      'INSERT IGNORE INTO faculties (id, name, description, institute_id) VALUES (?, ?, ?, ?)',
      [1, 'Faculty of Information Technology', 'Computer Science and IT programs', 1]
    );

    await db.execute(
      'INSERT IGNORE INTO faculties (id, name, description, institute_id) VALUES (?, ?, ?, ?)',
      [2, 'Faculty of Business', 'Business and Management programs', 1]
    );

    // Create courses
    const courses = [
      {
        id: 1,
        name: 'Bachelor of Computer Science',
        description: 'Comprehensive computer science program covering programming, algorithms, and software development',
        duration: '4 years',
        fee: 45000.00,
        requirements: JSON.stringify(['Mathematics', 'English', 'Science']),
        entry_requirements: 'Minimum C+ in LGCSE Mathematics and English',
        qualification_requirements: 'LGCSE Certificate with at least 5 credits',
        faculty_id: 1,
        available_slots: 50
      },
      {
        id: 2,
        name: 'Bachelor of Business Administration',
        description: 'Business management and administration program',
        duration: '3 years',
        fee: 40000.00,
        requirements: JSON.stringify(['Mathematics', 'English']),
        entry_requirements: 'Minimum C+ in LGCSE Mathematics and English',
        qualification_requirements: 'LGCSE Certificate with at least 5 credits',
        faculty_id: 2,
        available_slots: 40
      }
    ];

    for (const course of courses) {
      await db.execute(
        'INSERT IGNORE INTO courses (id, name, description, duration, fee, requirements, entry_requirements, qualification_requirements, faculty_id, available_slots) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [course.id, course.name, course.description, course.duration, course.fee, course.requirements, course.entry_requirements, course.qualification_requirements, course.faculty_id, course.available_slots]
      );
    }

    console.log('Database seeded successfully!');
    console.log('\nDefault login credentials:');
    console.log('Admin: admin@careerpath.ls / password');
    console.log('Institute: info@limkokwing.ac.ls / password');
    console.log('Student: student1@example.com / password');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();