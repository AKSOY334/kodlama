import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../config/database.js';
import { generateToken } from '../utils/jwt.js';

const router = express.Router();

// POST /api/auth/register - Kullanıcı Kaydı
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Tüm alanlar zorunludur.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Parola en az 6 karakter olmalıdır.'
      });
    }

    // Email kontrolü
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Bu email adresi zaten kullanılıyor.'
      });
    }

    // Parolayı hash'le
    const hashedPassword = await bcrypt.hash(password, 10);

    // Kullanıcıyı kaydet (Default role: user)
    const result = db.prepare(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
    ).run(name, email, hashedPassword, 'user');

    const userId = result.lastInsertRowid;

    // JWT token oluştur (Role bilgisini de ekleyebiliriz ama payload'a eklemek şart değil, veritabanından çekmek daha güvenli olabilir)
    // Ancak client tarafında kontrol için response'a ekliyoruz.
    const token = generateToken(userId);

    res.status(201).json({
      success: true,
      message: 'Kullanıcı başarıyla kaydedildi.',
      data: {
        userId,
        name,
        email,
        role: 'user',
        token
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login - Kullanıcı Girişi
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email ve parola gereklidir.'
      });
    }

    // Kullanıcıyı bul
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email veya parola hatalı.'
      });
    }

    // Parolayı kontrol et
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email veya parola hatalı.'
      });
    }

    // JWT token oluştur
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      message: 'Giriş başarılı.',
      data: {
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
        token
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
