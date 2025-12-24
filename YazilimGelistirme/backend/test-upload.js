import fs from 'fs';
import path from 'path';

const API_URL = 'http://localhost:3001/api';
let token = '';
let userId = null;
let taskId = null;
let attachmentId = null;

const testUser = {
    name: 'Test Uploader',
    email: `uploader-${Date.now()}@test.com`,
    password: 'password123'
};

async function runTests() {
    console.log('🚀 Starting File Management Tests...');

    // 1. Register / Login
    try {
        console.log('\n1️⃣ Registering User...');
        const regRes = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser)
        });
        const regData = await regRes.json();

        if (regData.success) {
            token = regData.data.token;
            userId = regData.data.userId;
            console.log('✅ Registered:', regData.data.email);
        } else {
            console.error('❌ Registration failed:', regData.message);
            return;
        }
    } catch (err) {
        console.error('❌ Auth Error:', err);
        return;
    }

    // 2. Create Task
    try {
        console.log('\n2️⃣ Creating Task...');
        const taskRes = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                title: 'File Upload Test Task',
                category: 'work',
                description: 'Testing file uploads'
            })
        });
        const taskData = await taskRes.json();

        if (taskData.success) {
            taskId = taskData.data.id;
            console.log('✅ Task Created ID:', taskId);
        } else {
            console.error('❌ Task Creation failed:', taskData.message);
            return;
        }
    } catch (err) {
        console.error('❌ Task Error:', err);
        return;
    }

    // 3. Create Dummy File
    const dummyFilePath = 'test-file.txt';
    fs.writeFileSync(dummyFilePath, 'Hello World! This is a test file.');

    // 4. Upload File
    try {
        console.log('\n3️⃣ Uploading File...');
        const formData = new FormData();
        const fileContent = fs.readFileSync(dummyFilePath);
        const blob = new Blob([fileContent], { type: 'text/plain' });

        // Note: Standard fetch FormData might behave differently in Node vs Browser
        // We strictly need to simulate multipart request carefully in Node if not using a library like 'form-data'
        // But Node 18+ supports FormData natively. However, appending file from fs requires converting to Blob.

        formData.append('file', blob, 'test-file.txt');
        formData.append('taskId', taskId);

        const uploadRes = await fetch(`${API_URL}/attachments/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        // Since we are mocking a browser environment's FormData behavior which Node's native fetch supports but 
        // there are nuances with file streams. Let's send a proper request.
        // Actually, Node's native FormData takes Blob.

        const uploadData = await uploadRes.json();

        if (uploadData.success) {
            attachmentId = uploadData.data.id;
            console.log('✅ File Uploaded ID:', attachmentId);
        } else {
            console.error('❌ Upload failed:', uploadData.message);
            // It might fail because we set 'text/plain' but allowed types are only PDF, Image, Docs.
            // Let's retry with a fake JPG signature if it complained about type.
            console.log('   (Did it fail due to file type? Supported: PDF, PNG, JPG, DOCX, XLSX)');
        }

    } catch (err) {
        console.error('❌ Upload Error:', err);
    }

    // 5. Retry Upload with allowed type if failed
    if (!attachmentId) {
        console.log('\n3️⃣🔄 Retrying Upload with allowed extension (test.png)...');
        const dummyPngPath = 'test.png';
        fs.writeFileSync(dummyPngPath, 'fake-png-content');

        try {
            const formData = new FormData();
            const fileContent = fs.readFileSync(dummyPngPath);
            const blob = new Blob([fileContent], { type: 'image/png' });

            formData.append('file', blob, 'test.png');
            formData.append('taskId', taskId);

            const uploadRes = await fetch(`${API_URL}/attachments/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
            const uploadData = await uploadRes.json();
            if (uploadData.success) {
                attachmentId = uploadData.data.id;
                console.log('✅ File Uploaded (Retry) ID:', attachmentId);
            } else {
                console.error('❌ Upload Retry failed:', uploadData.message);
                return;
            }

            fs.unlinkSync(dummyPngPath);
        } catch (err) {
            console.error('❌ Retry Error:', err);
            return;
        }
    }

    // 6. List Files
    try {
        console.log('\n4️⃣ Listing Files...');
        const listRes = await fetch(`${API_URL}/attachments/task/${taskId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const listData = await listRes.json();
        if (listData.success && listData.data.length > 0) {
            console.log(`✅ Found ${listData.data.length} files`);
        } else {
            console.error('❌ Listing failed or empty:', listData);
        }
    } catch (err) {
        console.error('❌ List Error:', err);
    }

    // 7. Download File
    try {
        console.log('\n5️⃣ Downloading File...');
        const downRes = await fetch(`${API_URL}/attachments/${attachmentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (downRes.ok) {
            console.log('✅ Download status OK');
        } else {
            console.error('❌ Download failed:', downRes.status);
        }
    } catch (err) {
        console.error('❌ Download Error:', err);
    }

    // 8. Delete File
    try {
        console.log('\n6️⃣ Deleting File...');
        const delRes = await fetch(`${API_URL}/attachments/${attachmentId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const delData = await delRes.json();
        if (delData.success) {
            console.log('✅ File Deleted');
        } else {
            console.error('❌ Delete failed:', delData.message);
        }
    } catch (err) {
        console.error('❌ Delete Error:', err);
    }

    // Cleanup
    if (fs.existsSync(dummyFilePath)) fs.unlinkSync(dummyFilePath);

    console.log('\n🏁 Tests Completed.');
}

runTests();
