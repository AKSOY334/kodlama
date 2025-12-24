import db from './config/database.js';
import bcrypt from 'bcryptjs';

const createAdmin = async () => {
    console.log('👑 Creating Admin User...');

    const email = 'admin@example.com';
    const password = 'admin123';
    const name = 'System Admin';

    try {
        // Check if admin exists
        const existingAdmin = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

        if (existingAdmin) {
            console.log('⚠️ Admin user already exists.');

            // Ensure role is admin
            if (existingAdmin.role !== 'admin') {
                db.prepare('UPDATE users SET role = ? WHERE email = ?').run('admin', email);
                console.log('✅ Updated existing user role to admin.');
            }
            return;
        }

        // Create admin
        const hashedPassword = await bcrypt.hash(password, 10);

        db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run(name, email, hashedPassword, 'admin');

        console.log('✅ Admin user created successfully.');
        console.log('📧 Email:', email);
        console.log('🔑 Password:', password);

    } catch (error) {
        console.error('❌ Failed to create admin:', error);
    }
};

createAdmin();
