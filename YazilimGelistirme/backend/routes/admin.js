import express from 'express';
import db from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';
import { adminMiddleware } from '../middleware/admin.js';

const router = express.Router();

// Middleware chain: Auth check -> Admin check
router.use(authMiddleware);
router.use(adminMiddleware);

// GET /api/admin/tasks - Tüm görevleri listele (Tüm kullanıcılar)
router.get('/tasks', (req, res, next) => {
    try {
        const tasks = db.prepare(`
      SELECT t.*, u.name as userName, u.email as userEmail 
      FROM tasks t
      JOIN users u ON t.userId = u.id
      ORDER BY t.createdAt DESC
    `).all();

        // Her görev için ekleri getir
        const tasksWithAttachments = tasks.map(task => {
            const attachments = db.prepare(`
                SELECT a.id, a.originalName, a.filename, a.size, a.mimetype, a.createdAt, u.name as uploaderName 
                FROM attachments a
                JOIN users u ON a.userId = u.id
                WHERE a.taskId = ?
            `).all(task.id);
            return { ...task, attachments };
        });

        res.status(200).json({
            success: true,
            data: tasksWithAttachments
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/admin/tasks/:id - Herhangi bir görevi sil
router.delete('/tasks/:id', (req, res, next) => {
    try {
        const { id } = req.params;

        const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: 'Görev bulunamadı.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Görev yönetici tarafından silindi.'
        });
    } catch (error) {
        next(error);
    }
});

// PUT /api/admin/tasks/:id/assign - Görevi başka kullanıcıya ata
router.put('/tasks/:id/assign', (req, res, next) => {
    try {
        const taskId = req.params.id;
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'Hedef kullanıcı ID zorunludur.'
            });
        }

        // Kullanıcının var olup olmadığını kontrol et
        const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Kullanıcı bulunamadı.'
            });
        }

        // Görevi güncelle
        const result = db.prepare('UPDATE tasks SET userId = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?').run(userId, taskId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: 'Görev bulunamadı.'
            });
        }

        const updatedTask = db.prepare(`
        SELECT t.*, u.name as userName 
        FROM tasks t 
        JOIN users u ON t.userId = u.id
        WHERE t.id = ?
    `).get(taskId);

        res.status(200).json({
            success: true,
            message: `Görev başarıyla ${updatedTask.userName} kullanıcısına atandı.`,
            data: updatedTask
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/admin/users - Tüm kullanıcıları listele (Atama yapmak için gerekli)
router.get('/users', (req, res, next) => {
    try {
        const users = db.prepare('SELECT id as userId, name, email, role, createdAt FROM users').all();
        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
});

export default router;
