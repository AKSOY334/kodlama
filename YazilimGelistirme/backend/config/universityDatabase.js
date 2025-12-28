import Database from 'better-sqlite3';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Separate SQLite DB for the University project requirements
const dbPath = join(__dirname, '..', 'university.db');
const db = new Database(dbPath);

// Ensure critical pragmas are enabled for this connection too
db.pragma('foreign_keys = ON');
db.pragma('recursive_triggers = ON');

// Load & apply schema (idempotent)
const schemaPath = join(__dirname, '..', 'sql', 'university_schema.sql');
const schemaSql = fs.readFileSync(schemaPath, 'utf8');
db.exec(schemaSql);

console.log('✅ University database initialized successfully');

export default db;

