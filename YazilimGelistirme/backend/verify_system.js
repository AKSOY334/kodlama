
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'database.db');
const db = new Database(dbPath);

async function verifySystem() {
    console.log('--- Checking Users ---');
    try {
        const users = db.prepare('SELECT id, name, email, role FROM users').all();

        if (users.length === 0) {
            console.log('⚠️ No users found in the database.');
        } else {
            console.table(users);
        }

        const admin = users.find(u => u.role === 'admin');

        if (!admin) {
            console.error('❌ No admin user found!');

            if (users.length > 0) {
                const firstUser = users[0];
                console.log(`Promoting user ${firstUser.email} to admin...`);
                db.prepare('UPDATE users SET role = ? WHERE id = ?').run('admin', firstUser.id);
                console.log('✅ User promoted to admin.');
            } else {
                console.log('⚠️ Please register a user via the app first, then run this script to promote them to admin.');
            }
        } else {
            console.log(`✅ Admin user found: ${admin.email}`);
        }

    } catch (error) {
        console.error('Database error:', error);
    }
}

verifySystem();
