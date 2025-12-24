import express from 'express';
import path from 'path';
import fs from 'fs';
import db from '../config/database.js';
import upload from '../middleware/upload.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Tüm route'lar için auth kontrolü
router.use(authMiddleware);

// POST /api/attachments/upload - Göreve dosya yükle
router.post('/upload', upload.single('file'), (req, res, next) => {
    try {
        const userId = req.userId;
        const { taskId } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: 'Lütfen bir dosya seçin.'
            });
        }

        if (!taskId) {
            // Yüklenen dosyayı sil
            fs.unlinkSync(file.path);
            return res.status(400).json({
                success: false,
                message: 'Task ID zorunludur.'
            });
        }

        // Görevin var olup olmadığını ve kullanıcıya ait olup olmadığını kontrol et
        const task = db.prepare('SELECT id FROM tasks WHERE id = ? AND userId = ?').get(taskId, userId);

        if (!task) {
            // Yüklenen dosyayı sil
            fs.unlinkSync(file.path);
            return res.status(404).json({
                success: false,
                message: 'Görev bulunamadı veya erişim yetkiniz yok.'
            });
        }

        // Veritabanına kaydet
        const result = db.prepare(`
      INSERT INTO attachments (taskId, userId, originalName, filename, path, size, mimetype)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
            taskId,
            userId,
            file.originalname,
            file.filename,
            file.path,
            file.size,
            file.mimetype
        );

        res.status(201).json({
            success: true,
            message: 'Dosya başarıyla yüklendi.',
            data: {
                id: result.lastInsertRowid,
                filename: file.filename,
                originalName: file.originalname,
                size: file.size,
                uploadDate: new Date()
            }
        });

    } catch (error) {
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        next(error);
    }
});

// GET /api/attachments/task/:taskId - Görevin dosyalarını listele
router.get('/task/:taskId', (req, res, next) => {
    try {
        const userId = req.userId;
        const { taskId } = req.params;

        // Görev kontrolü (Sadece kendi görevine ait dosyaları görebilir)
        const task = db.prepare('SELECT id FROM tasks WHERE id = ? AND userId = ?').get(taskId, userId);

        // NOT: Kullanıcı sadece kendi görevlerine ait dosyaları görebilsin
        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Görev bulunamadı.'
            });
        }

        const files = db.prepare(`
      SELECT id, originalName, size, createdAt 
      FROM attachments 
      WHERE taskId = ?
      ORDER BY createdAt DESC
    `).all(taskId);

        res.status(200).json({
            success: true,
            data: files
        });

    } catch (error) {
        next(error);
    }
});

// GET /api/attachments/:id - Dosya indir/görüntüle
router.get('/:id', (req, res, next) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        const attachment = db.prepare('SELECT * FROM attachments WHERE id = ? AND userId = ?').get(id, userId);

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: 'Dosya bulunamadı.'
            });
        }

        const filePath = path.resolve(attachment.path);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: 'Fiziksel dosya bulunamadı.'
            });
        }

        res.download(filePath, attachment.originalName);

    } catch (error) {
        next(error);
    }
});

// DELETE /api/attachments/:id - Dosya sil
router.delete('/:id', (req, res, next) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        const attachment = db.prepare('SELECT * FROM attachments WHERE id = ? AND userId = ?').get(id, userId);

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: 'Dosya bulunamadı.'
            });
        }

        // Dosyayı sistemden sil
        try {
            if (fs.existsSync(attachment.path)) {
                fs.unlinkSync(attachment.path);
            }
        } catch (err) {
            console.error('Dosya silinirken hata:', err);
        }

        // Veritabanından sil
        db.prepare('DELETE FROM attachments WHERE id = ?').run(id);

        res.status(200).json({
            success: true,
            message: 'Dosya başarıyla silindi.'
        });

    } catch (error) {
        next(error);
    }
});

export default router;
