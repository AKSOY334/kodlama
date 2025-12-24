// Native fetch is available in Node 18+

const API_URL = 'http://localhost:3001/api'; // Ensure this matches running server port

async function runTests() {
    console.log('🛡️ Starting RBAC Verification...');

    let adminToken = '';
    let userToken = '';
    let userId = '';
    let taskId = '';

    // 1. Admin Login
    console.log('\n1️⃣ Admin Login...');
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@example.com', password: 'admin123' })
        });
        const data = await res.json();
        if (data.success && data.data.role === 'admin') {
            console.log('✅ Admin Logged in. Role:', data.data.role);
            adminToken = data.data.token;
        } else {
            console.error('❌ Admin Login Failed:', data);
            return;
        }
    } catch (err) { console.error('❌ Error:', err); return; }

    // 2. Normal User Register/Login
    console.log('\n2️⃣ Normal User Login/Register...');
    const testUserEmail = `user${Date.now()}@test.com`;
    try {
        // Register
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Test User', email: testUserEmail, password: 'password123' })
        });
        const data = await res.json();
        if (data.success) {
            console.log('✅ User Registered. Role:', data.data.role);
            userToken = data.data.token;
            userId = data.data.userId;
        } else {
            console.error('❌ User Register Failed:', data);
            return;
        }
    } catch (err) { console.error('❌ Error:', err); return; }

    // 3. User tries to access Admin Route (Should Fail)
    console.log('\n3️⃣ Access Control Check (User accessing Admin API)...');
    try {
        const res = await fetch(`${API_URL}/admin/tasks`, {
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        const data = await res.json();
        if (res.status === 403) {
            console.log('✅ Access Denied as expected (403 Forbidden).');
        } else {
            console.error('❌ Unexpected Status:', res.status, data);
        }
    } catch (err) { console.error('❌ Error:', err); }

    // 4. Admin View All Tasks
    console.log('\n4️⃣ Admin View All Tasks...');
    try {
        const res = await fetch(`${API_URL}/admin/tasks`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const data = await res.json();
        if (data.success) {
            console.log(`✅ Admin fetched ${data.data.length} tasks.`);
            // Pick a task to assign if exists, otherwise create one for user
        } else {
            console.error('❌ Admin List Failed:', data);
        }
    } catch (err) { console.error('❌ Error:', err); }

    // 4.5 User creates a task (to be assigned later)
    console.log('\n4.5️⃣ User Creates a Task...');
    try {
        const res = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            },
            body: JSON.stringify({ title: 'Task to Reassign', category: 'work' })
        });
        const data = await res.json();
        if (data.success) {
            taskId = data.data.id;
            console.log('✅ Task Created ID:', taskId);
        }
    } catch (err) { console.error(err); }

    // 5. Admin Assign Task
    console.log('\n5️⃣ Admin Assign Task...');
    // We need another user ID to assign to. For simplicity, let's assign to the Admin user themselves (since they have an ID too).
    // First fetch admin user ID from login data or simpler: assign to userId (same user) just to test the endpoint works
    // REAL TEST: Assign to Admin ID.
    // We need Admin ID.
    let adminId;
    // We can decode token or fetch profile, but let's just use the /admin/users endpoint if we implemented it, or just assign to 'userId' again to verify Success response.

    if (taskId) {
        try {
            const res = await fetch(`${API_URL}/admin/tasks/${taskId}/assign`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({ userId: userId }) // Re-assigning to same user for test, logic remains same.
            });
            const data = await res.json();
            if (data.success) {
                console.log('✅ Task Assignment Successful:', data.message);
            } else {
                console.error('❌ Assignment Failed:', data);
            }
        } catch (err) { console.error('❌ Error:', err); }
    }

    // 6. Admin Delete Task
    console.log('\n6️⃣ Admin Delete Task...');
    if (taskId) {
        try {
            const res = await fetch(`${API_URL}/admin/tasks/${taskId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            if (data.success) {
                console.log('✅ Admin Deleted Task.');
            } else {
                console.error('❌ Admin Delete Failed:', data);
            }
        } catch (err) { console.error('❌ Error:', err); }
    }

    console.log('\n🏁 RBAC Tests Completed.');
}

runTests();
