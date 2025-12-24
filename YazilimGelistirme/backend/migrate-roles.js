import db from './config/database.js';

console.log('🔄 Starting migration: Add role to users...');

try {
    // Check if role column exists
    const tableInfo = db.prepare('PRAGMA table_info(users)').all();
    const roleExists = tableInfo.some(col => col.name === 'role');

    if (roleExists) {
        console.log('⚠️ Role column already exists. Skipping...');
    } else {
        // Add role column
        db.exec(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'`);
        console.log('✅ Role column added successfully.');

        // Update existing users to have 'user' role (handled by DEFAULT but good to be explicit for logic consistency if needed)
        // SQLite default handles it for new rows and filling existing ones.
    }
} catch (error) {
    console.error('❌ Migration failed:', error);
}
