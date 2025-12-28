-- University Course Registration & Timetable - SQLite Schema
-- Targets: Students, Instructors, Courses, Sections, Rooms, Timetables
-- Includes: capacity + waitlist, schedule (time/room/instructor/student) conflict checks

PRAGMA foreign_keys = ON;
PRAGMA recursive_triggers = ON;

-- ===============
-- Core dimensions
-- ===============

CREATE TABLE IF NOT EXISTS students (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  student_no    TEXT NOT NULL UNIQUE,
  first_name    TEXT NOT NULL,
  last_name     TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  department    TEXT,
  year_level    INTEGER CHECK (year_level IS NULL OR (year_level BETWEEN 1 AND 8)),
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS instructors (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  instructor_no  TEXT NOT NULL UNIQUE,
  first_name     TEXT NOT NULL,
  last_name      TEXT NOT NULL,
  email          TEXT NOT NULL UNIQUE,
  department     TEXT,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  course_code  TEXT NOT NULL UNIQUE,
  course_name  TEXT NOT NULL,
  credits      INTEGER NOT NULL DEFAULT 3 CHECK (credits BETWEEN 0 AND 30),
  department   TEXT,
  description  TEXT,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS course_prerequisites (
  course_id          INTEGER NOT NULL,
  prerequisite_id    INTEGER NOT NULL,
  PRIMARY KEY (course_id, prerequisite_id),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (prerequisite_id) REFERENCES courses(id) ON DELETE CASCADE,
  CHECK (course_id <> prerequisite_id)
);

CREATE TABLE IF NOT EXISTS terms (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  year       INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2100),
  season     TEXT NOT NULL CHECK (season IN ('Fall', 'Spring', 'Summer')),
  name       TEXT GENERATED ALWAYS AS (CAST(year AS TEXT) || ' ' || season) VIRTUAL,
  UNIQUE (year, season)
);

CREATE TABLE IF NOT EXISTS rooms (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  building     TEXT NOT NULL,
  room_number  TEXT NOT NULL,
  capacity     INTEGER CHECK (capacity IS NULL OR capacity >= 0),
  UNIQUE (building, room_number)
);

-- ==================
-- Offering & schedule
-- ==================

CREATE TABLE IF NOT EXISTS sections (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id        INTEGER NOT NULL,
  term_id          INTEGER NOT NULL,
  section_no       TEXT NOT NULL, -- e.g. "A", "01"
  instructor_id    INTEGER,
  room_id          INTEGER,
  capacity         INTEGER NOT NULL DEFAULT 30 CHECK (capacity >= 0),
  enrolled_count   INTEGER NOT NULL DEFAULT 0 CHECK (enrolled_count >= 0),
  waitlist_count   INTEGER NOT NULL DEFAULT 0 CHECK (waitlist_count >= 0),
  status           TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'cancelled')),
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (course_id, term_id, section_no),
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (term_id) REFERENCES terms(id) ON DELETE CASCADE,
  FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE SET NULL,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
);

-- Meeting times for a section (timetable)
-- day_of_week: 1=Mon ... 7=Sun
-- start_time/end_time: "HH:MM" 24h format (lexicographic comparisons work)
CREATE TABLE IF NOT EXISTS section_meetings (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  section_id   INTEGER NOT NULL,
  day_of_week  INTEGER NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
  start_time   TEXT NOT NULL,
  end_time     TEXT NOT NULL,
  FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
  CHECK (length(start_time) = 5 AND substr(start_time, 3, 1) = ':'),
  CHECK (length(end_time) = 5 AND substr(end_time, 3, 1) = ':'),
  CHECK (start_time < end_time)
);

CREATE INDEX IF NOT EXISTS idx_section_meetings_section ON section_meetings(section_id);

-- ===============
-- Registration flow
-- ===============

CREATE TABLE IF NOT EXISTS enrollments (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   INTEGER NOT NULL,
  section_id   INTEGER NOT NULL,
  status       TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'waitlisted', 'dropped')),
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (student_id, section_id),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_enrollments_student_status ON enrollments(student_id, status);
CREATE INDEX IF NOT EXISTS idx_enrollments_section_status ON enrollments(section_id, status, created_at);

-- ==========================
-- Conflict checks (Timetable)
-- ==========================

-- Room-time conflict: same room, same term, overlapping on same day
CREATE TRIGGER IF NOT EXISTS trg_room_time_conflict
BEFORE INSERT ON section_meetings
BEGIN
  SELECT
    CASE
      WHEN (
        SELECT COUNT(*)
        FROM section_meetings m2
        JOIN sections s2 ON s2.id = m2.section_id
        JOIN sections s1 ON s1.id = NEW.section_id
        WHERE s1.term_id = s2.term_id
          AND s1.room_id IS NOT NULL
          AND s1.room_id = s2.room_id
          AND m2.day_of_week = NEW.day_of_week
          AND m2.section_id <> NEW.section_id
          AND NEW.start_time < m2.end_time
          AND NEW.end_time > m2.start_time
      ) > 0
      THEN RAISE(ABORT, 'Room timetable conflict')
    END;
END;

-- Instructor-time conflict: same instructor, same term, overlapping on same day
CREATE TRIGGER IF NOT EXISTS trg_instructor_time_conflict
BEFORE INSERT ON section_meetings
BEGIN
  SELECT
    CASE
      WHEN (
        SELECT COUNT(*)
        FROM section_meetings m2
        JOIN sections s2 ON s2.id = m2.section_id
        JOIN sections s1 ON s1.id = NEW.section_id
        WHERE s1.term_id = s2.term_id
          AND s1.instructor_id IS NOT NULL
          AND s1.instructor_id = s2.instructor_id
          AND m2.day_of_week = NEW.day_of_week
          AND m2.section_id <> NEW.section_id
          AND NEW.start_time < m2.end_time
          AND NEW.end_time > m2.start_time
      ) > 0
      THEN RAISE(ABORT, 'Instructor timetable conflict')
    END;
END;

-- Student-time conflict: when enrolling as "enrolled", ensure no overlap in same term
CREATE TRIGGER IF NOT EXISTS trg_student_time_conflict
BEFORE INSERT ON enrollments
WHEN NEW.status = 'enrolled'
BEGIN
  SELECT
    CASE
      WHEN (
        SELECT COUNT(*)
        FROM enrollments e2
        JOIN sections s2 ON s2.id = e2.section_id
        JOIN sections s1 ON s1.id = NEW.section_id
        JOIN section_meetings m1 ON m1.section_id = s1.id
        JOIN section_meetings m2 ON m2.section_id = s2.id
        WHERE e2.student_id = NEW.student_id
          AND e2.status = 'enrolled'
          AND s1.term_id = s2.term_id
          AND m1.day_of_week = m2.day_of_week
          AND m1.start_time < m2.end_time
          AND m1.end_time > m2.start_time
      ) > 0
      THEN RAISE(ABORT, 'Student timetable conflict')
    END;
END;

-- =========================
-- Capacity & waitlist logic
-- =========================

-- Keep section counters in sync (safe recompute)
CREATE TRIGGER IF NOT EXISTS trg_recount_section_after_insert
AFTER INSERT ON enrollments
BEGIN
  UPDATE sections
    SET enrolled_count = (
          SELECT COUNT(*) FROM enrollments
          WHERE section_id = NEW.section_id AND status = 'enrolled'
        ),
        waitlist_count = (
          SELECT COUNT(*) FROM enrollments
          WHERE section_id = NEW.section_id AND status = 'waitlisted'
        ),
        updated_at = CURRENT_TIMESTAMP
  WHERE id = NEW.section_id;
END;

CREATE TRIGGER IF NOT EXISTS trg_recount_section_after_update
AFTER UPDATE OF status ON enrollments
BEGIN
  UPDATE sections
    SET enrolled_count = (
          SELECT COUNT(*) FROM enrollments
          WHERE section_id = NEW.section_id AND status = 'enrolled'
        ),
        waitlist_count = (
          SELECT COUNT(*) FROM enrollments
          WHERE section_id = NEW.section_id AND status = 'waitlisted'
        ),
        updated_at = CURRENT_TIMESTAMP
  WHERE id = NEW.section_id;
END;

CREATE TRIGGER IF NOT EXISTS trg_recount_section_after_delete
AFTER DELETE ON enrollments
BEGIN
  UPDATE sections
    SET enrolled_count = (
          SELECT COUNT(*) FROM enrollments
          WHERE section_id = OLD.section_id AND status = 'enrolled'
        ),
        waitlist_count = (
          SELECT COUNT(*) FROM enrollments
          WHERE section_id = OLD.section_id AND status = 'waitlisted'
        ),
        updated_at = CURRENT_TIMESTAMP
  WHERE id = OLD.section_id;
END;

-- Auto-demote overflow enrollment to waitlist (last insert loses when over capacity)
CREATE TRIGGER IF NOT EXISTS trg_capacity_demote_overflow
AFTER INSERT ON enrollments
WHEN NEW.status = 'enrolled'
BEGIN
  UPDATE enrollments
    SET status = 'waitlisted',
        updated_at = CURRENT_TIMESTAMP
  WHERE id = NEW.id
    AND (
      (SELECT COUNT(*) FROM enrollments WHERE section_id = NEW.section_id AND status = 'enrolled')
      >
      (SELECT capacity FROM sections WHERE id = NEW.section_id)
    );
END;

-- Promote first waitlisted student when a seat opens up
CREATE TRIGGER IF NOT EXISTS trg_promote_waitlist_on_drop
AFTER UPDATE OF status ON enrollments
WHEN OLD.status = 'enrolled' AND NEW.status = 'dropped'
BEGIN
  UPDATE enrollments
    SET status = 'enrolled',
        updated_at = CURRENT_TIMESTAMP
  WHERE id = (
    SELECT e.id
    FROM enrollments e
    WHERE e.section_id = NEW.section_id
      AND e.status = 'waitlisted'
    ORDER BY e.created_at ASC
    LIMIT 1
  )
  AND (
    (SELECT COUNT(*) FROM enrollments WHERE section_id = NEW.section_id AND status = 'enrolled')
    <
    (SELECT capacity FROM sections WHERE id = NEW.section_id)
  );
END;

-- Updated timestamps
CREATE TRIGGER IF NOT EXISTS trg_enrollments_updated_at
AFTER UPDATE ON enrollments
WHEN NEW.updated_at = OLD.updated_at
BEGIN
  UPDATE enrollments SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_sections_updated_at
AFTER UPDATE ON sections
WHEN NEW.updated_at = OLD.updated_at
BEGIN
  UPDATE sections SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

