import db from '../config/database.js';

export const adminMiddleware = (req, res, next) => {
    try {
        // req.userId must be set by authMiddleware
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: 'Yetkilendirme gerekli.'
            });
        }

        const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.userId);

        if (!user || user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Erişim reddedildi. Yönetici yetkisi gerekli.'
            });
        }

        next();
    } catch (error) {
        next(error);
    }
};
