import express from 'express';
import universityDb from '../config/universityDatabase.js';

const router = express.Router();

// GET /api/university/health - DB + schema sanity check
router.get('/health', (req, res, next) => {
  try {
    const tables = universityDb
      .prepare(
        `
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
          AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `
      )
      .all()
      .map((r) => r.name);

    const counts = {
      students: universityDb.prepare('SELECT COUNT(*) AS c FROM students').get().c,
      instructors: universityDb.prepare('SELECT COUNT(*) AS c FROM instructors').get().c,
      courses: universityDb.prepare('SELECT COUNT(*) AS c FROM courses').get().c,
      terms: universityDb.prepare('SELECT COUNT(*) AS c FROM terms').get().c,
      rooms: universityDb.prepare('SELECT COUNT(*) AS c FROM rooms').get().c,
      sections: universityDb.prepare('SELECT COUNT(*) AS c FROM sections').get().c,
      section_meetings: universityDb.prepare('SELECT COUNT(*) AS c FROM section_meetings').get().c,
      enrollments: universityDb.prepare('SELECT COUNT(*) AS c FROM enrollments').get().c
    };

    res.status(200).json({
      success: true,
      message: 'University DB is ready',
      data: {
        tables,
        counts
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;

