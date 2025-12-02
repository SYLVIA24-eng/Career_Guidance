const db = require('../config/database');

async function addUserIdToAdmissions() {
  try {
    console.log('Adding user_id column to admissions table...');
    
    // Check if column exists
    const [columns] = await db.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'admissions' 
      AND COLUMN_NAME = 'user_id'
    `);
    
    if (columns.length === 0) {
      // Add user_id column
      await db.execute(`
        ALTER TABLE admissions 
        ADD COLUMN user_id INT NOT NULL AFTER application_id
      `);
      
      // Add foreign key constraint
      await db.execute(`
        ALTER TABLE admissions 
        ADD CONSTRAINT fk_admissions_user 
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      `);
      
      // Add unique constraint
      await db.execute(`
        ALTER TABLE admissions 
        ADD CONSTRAINT unique_user_admission UNIQUE (user_id)
      `);
      
      console.log('user_id column added successfully!');
    } else {
      console.log('user_id column already exists');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

addUserIdToAdmissions();