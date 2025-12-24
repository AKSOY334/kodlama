import { verifyToken } from '../utils/jwt.js';

// JWT Authentication Middleware
export const authMiddleware = (req, res, next) => {
  try {
    // Token'ı header'dan al
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Erişim reddedildi. Token bulunamadı.'
      });
    }

    const token = authHeader.substring(7); // "Bearer " kısmını çıkar
    
    // Token'ı doğrula
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Geçersiz veya süresi dolmuş token.'
      });
    }

    // Kullanıcı ID'sini request objesine ekle
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token doğrulama hatası.'
    });
  }
};
