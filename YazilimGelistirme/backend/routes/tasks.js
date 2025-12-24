import express from 'express';
import db from '../config/database.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Tüm task route'ları JWT ile korunmalı
router.use(authMiddleware);

// GET /api/tasks/stats - İstatistikler (Bu route önce tanımlanmalı)
router.get('/stats', (req, res, next) => {
  try {
    const userId = req.userId;

    // Kategoriye göre görev sayıları
    const categoryStats = db.prepare(`
      SELECT category, COUNT(*) as count
      FROM tasks
      WHERE userId = ?
      GROUP BY category
    `).all(userId);

    // Duruma göre görev sayıları
    const statusStats = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM tasks
      WHERE userId = ?
      GROUP BY status
    `).all(userId);

    // Toplam görev sayısı
    const totalTasks = db.prepare('SELECT COUNT(*) as total FROM tasks WHERE userId = ?').get(userId);

    res.status(200).json({
      success: true,
      data: {
        totalTasks: totalTasks.total,
        byCategory: categoryStats.reduce((acc, item) => {
          acc[item.category] = item.count;
          return acc;
        }, {}),
        byStatus: statusStats.reduce((acc, item) => {
          acc[item.status] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/tasks - Tüm görevleri getir (sadece giriş yapmış kullanıcının)
router.get('/', (req, res, next) => {
  try {
    const userId = req.userId;

    const tasks = db.prepare(`
      SELECT * FROM tasks 
      WHERE userId = ? 
      ORDER BY createdAt DESC
    `).all(userId);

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

// POST /api/tasks - Yeni görev oluştur
router.post('/', (req, res, next) => {
  try {
    const userId = req.userId;
    const { title, description, category, status, dueDate, dueTime } = req.body;

    // Validation
    if (!title || !category) {
      return res.status(400).json({
        success: false,
        message: 'Başlık ve kategori zorunludur.'
      });
    }

    // Görev ekle
    const result = db.prepare(`
      INSERT INTO tasks (userId, title, description, category, status, dueDate, dueTime)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      title,
      description || null,
      category,
      status || 'pending',
      dueDate || null,
      dueTime || null
    );

    const taskId = result.lastInsertRowid;

    // Oluşturulan görevi getir
    const newTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);

    res.status(201).json({
      success: true,
      message: 'Görev başarıyla oluşturuldu.',
      data: newTask
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/tasks/:id - Görevi güncelle
router.put('/:id', (req, res, next) => {
  try {
    const userId = req.userId;
    const taskId = req.params.id;
    const { title, description, category, status, dueDate, dueTime } = req.body;

    // Görevin var olup olmadığını ve kullanıcıya ait olup olmadığını kontrol et
    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ? AND userId = ?').get(taskId, userId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Görev bulunamadı veya erişim yetkiniz yok.'
      });
    }

    // Mevcut değerleri kullan, sadece gönderilen alanları güncelle
    const updatedTitle = title !== undefined ? title : existingTask.title;
    const updatedDescription = description !== undefined ? description : existingTask.description;
    const updatedCategory = category !== undefined ? category : existingTask.category;
    const updatedStatus = status !== undefined ? status : existingTask.status;
    const updatedDueDate = dueDate !== undefined ? dueDate : existingTask.dueDate;
    const updatedDueTime = dueTime !== undefined ? dueTime : existingTask.dueTime;

    // Validation - title ve category boş olamaz
    if (!updatedTitle || updatedTitle.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Başlık boş olamaz.'
      });
    }

    if (!updatedCategory || updatedCategory.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Kategori boş olamaz.'
      });
    }

    // Görevi güncelle
    db.prepare(`
      UPDATE tasks 
      SET title = ?, description = ?, category = ?, status = ?, dueDate = ?, dueTime = ?, updatedAt = CURRENT_TIMESTAMP
      WHERE id = ? AND userId = ?
    `).run(
      updatedTitle,
      updatedDescription,
      updatedCategory,
      updatedStatus,
      updatedDueDate,
      updatedDueTime,
      taskId,
      userId
    );

    // Güncellenmiş görevi getir
    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);

    res.status(200).json({
      success: true,
      message: 'Görev başarıyla güncellendi.',
      data: updatedTask
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tasks/:id - Görevi sil
router.delete('/:id', (req, res, next) => {
  try {
    const userId = req.userId;
    const taskId = req.params.id;

    // Görevin var olup olmadığını ve kullanıcıya ait olup olmadığını kontrol et
    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ? AND userId = ?').get(taskId, userId);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Görev bulunamadı veya erişim yetkiniz yok.'
      });
    }

    // Görevi sil
    db.prepare('DELETE FROM tasks WHERE id = ? AND userId = ?').run(taskId, userId);

    res.status(200).json({
      success: true,
      message: 'Görev başarıyla silindi.'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
