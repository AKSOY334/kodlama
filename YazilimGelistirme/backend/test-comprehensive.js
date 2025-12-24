// Native fetch is available in Node 18+
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_URL = 'http://localhost:3001/api';

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTests() {
    console.log('🚀 Starting Comprehensive Project Test Suite...\n');

    let userToken = '';
    let adminToken = '';
    let userId = 0;
    let taskId = 0;
    let attachmentId = 0;

    // 1. AUTHENTICATION & SECURITY
    console.log('--- 1. Authentication & Security ---');

    // 1.1 Register User
    try {
        const email = `testuser_${Date.now()}@example.com`;
        console.log(`Creating User: ${email}`);
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Test User', email, password: 'password123' })
        });
        const data = await res.json();
        if (res.ok) {
            userToken = data.data.token;
            userId = data.data.userId;
            console.log('✅ Register: Success');
        } else throw new Error(data.message);
    } catch (e) { console.error('❌ Register Failed:', e.message); }

    // 1.2 Invalid Login Check
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'wrong@example.com', password: 'wrong' })
        });
        if (res.status === 401) console.log('✅ Invalid Login: Blocked (401)');
        else console.error('❌ Invalid Login: Unexpected Status', res.status);
    } catch (e) { console.error(e); }

    // 2. TASK MANAGEMENT (CRUD)
    console.log('\n--- 2. Task Management ---');

    // 2.1 Create Task
    try {
        const res = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
            body: JSON.stringify({
                title: 'Test Task',
                description: 'Test Desc',
                category: 'work',
                dueDate: '2025-12-31',
                dueTime: '12:00'
            })
        });
        const data = await res.json();
        taskId = data.data.id;
        console.log('✅ Create Task: Success (ID: ' + taskId + ')');
    } catch (e) { console.error('❌ Create Task Failed'); }

    // 2.2 List Tasks
    try {
        const res = await fetch(`${API_URL}/tasks`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const data = await res.json();
        if (data.data.length > 0) console.log(`✅ List Tasks: Found ${data.data.length} tasks`);
        else console.error('❌ List Tasks: No tasks found');
    } catch (e) { console.error(e); }

    // 2.3 Update Task (Status)
    try {
        const res = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` },
            body: JSON.stringify({ status: 'in-progress' })
        });
        if (res.ok) console.log('✅ Update Task: Success');
    } catch (e) { console.error(e); }


    // 3. FILE MANAGEMENT (Extended Req 8.1)
    console.log('\n--- 3. File Management (Attachments) ---');

    // Create a dummy file
    const filePath = path.join(__dirname, 'test_file.txt');
    fs.writeFileSync(filePath, 'Hello World Content');

    try {
        const formData = new FormData();
        formData.append('taskId', taskId.toString());

        // In Node 22 native FormData, appending a stream might differ. 
        // We'll read the file as a Blob.
        const fileBuffer = fs.readFileSync(filePath);
        const blob = new Blob([fileBuffer], { type: 'text/plain' });
        formData.append('file', blob, 'test_file.txt');

        const res = await fetch(`${API_URL}/attachments/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${userToken}` },
            body: formData
        });
        const data = await res.json();
        if (res.ok) {
            attachmentId = data.data.id;
            console.log('✅ Upload File: Success (ID: ' + attachmentId + ')');
        } else throw new Error(data.message);
    } catch (e) { console.error('❌ Upload Failed:', e.message); }
    finally { fs.unlinkSync(filePath); } // Cleanup

    // List Attachments
    try {
        const res = await fetch(`${API_URL}/attachments/task/${taskId}`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const data = await res.json();
        if (data.data.length > 0) console.log('✅ List Attachments: Success');
    } catch (e) { console.error(e); }

    // 4. ROLE BASED AUTHORIZATION (Extended Req 8.2)
    console.log('\n--- 4. Role-Based Authorization ---');

    // 4.1 Admin Login
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.com', password: 'admin123' })
        });
        const data = await res.json();
        if (res.ok && data.data.role === 'admin') {
            adminToken = data.data.token;
            console.log('✅ Admin Login: Success');
        } else throw new Error('Admin login failed');
    } catch (e) { console.error('❌ Admin Login Failed:', e.message); }

    // 4.2 Admin View All Tasks
    try {
        const res = await fetch(`${API_URL}/admin/tasks`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        if (res.ok) console.log('✅ Admin View All Tasks: Success');
        else console.error('❌ Admin View Failed');
    } catch (e) { console.error(e); }

    // 4.3 Access Control (User -> Admin Route)
    try {
        const res = await fetch(`${API_URL}/admin/tasks`, {
            headers: { 'Authorization': `Bearer ${userToken}` } // User token
        });
        if (res.status === 403) console.log('✅ Security Check: User blocked from Admin API (403)');
        else console.error('❌ Security Check: Failed (Status ' + res.status + ')');
    } catch (e) { console.error(e); }

    // 4.4 Admin Delete User Task
    try {
        const res = await fetch(`${API_URL}/admin/tasks/${taskId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        if (res.ok) console.log('✅ Admin Delete Task: Success');
        else console.error('❌ Admin Delete Failed');
    } catch (e) { console.error(e); }

    console.log('\n🏁 Comprehensive Tests Completed.');
}

runTests();
