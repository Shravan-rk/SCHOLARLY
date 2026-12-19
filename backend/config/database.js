import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, '..', '..', 'database', 'data');
export const DB_PATH = path.join(DATA_DIR, 'scholarly.db');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  mobile TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  age INTEGER,
  gender TEXT,
  state TEXT,
  district TEXT,
  category TEXT,
  education_level TEXT,
  course_name TEXT,
  college_name TEXT,
  academic_year TEXT,
  previous_percentage REAL,
  academic_status TEXT,
  annual_income REAL,
  parent_occupation TEXT,
  occupation TEXT,
  student_status TEXT,
  farmer_status TEXT,
  residence TEXT,
  disability INTEGER NOT NULL DEFAULT 0,
  special_categories TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS scholarships (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  department TEXT,
  scope TEXT NOT NULL DEFAULT 'Central',
  description TEXT,
  amount TEXT,
  eligibility_summary TEXT,
  documents TEXT NOT NULL DEFAULT '[]',
  open_date TEXT,
  close_date TEXT,
  official_url TEXT,
  education_levels TEXT NOT NULL DEFAULT '[]',
  categories TEXT NOT NULL DEFAULT '[]',
  max_income REAL,
  gender TEXT,
  states TEXT NOT NULL DEFAULT '[]',
  verified INTEGER NOT NULL DEFAULT 0,
  data_source TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS government_schemes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  department TEXT,
  category TEXT,
  scope TEXT NOT NULL DEFAULT 'Central',
  description TEXT,
  benefits TEXT,
  eligibility_summary TEXT,
  documents TEXT NOT NULL DEFAULT '[]',
  application_process TEXT,
  official_url TEXT,
  verified INTEGER NOT NULL DEFAULT 0,
  data_source TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS eligibility_criteria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('scholarship','scheme')),
  entity_id INTEGER NOT NULL,
  field TEXT NOT NULL,
  operator TEXT NOT NULL,
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  required INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS saved_scholarships (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scholarship_id INTEGER NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, scholarship_id)
);

CREATE TABLE IF NOT EXISTS saved_schemes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheme_id INTEGER NOT NULL REFERENCES government_schemes(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, scheme_id)
);

CREATE TABLE IF NOT EXISTS application_reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scholarship_id INTEGER REFERENCES scholarships(id) ON DELETE CASCADE,
  scheme_id INTEGER REFERENCES government_schemes(id) ON DELETE CASCADE,
  remind_on TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS application_tracking (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'other' CHECK (type IN ('scholarship','scheme','other')),
  official_url TEXT,
  deadline TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS document_checklists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('scholarship','scheme')),
  entity_id INTEGER NOT NULL,
  item_key TEXT NOT NULL,
  label TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, entity_type, entity_id, item_key)
);

CREATE TABLE IF NOT EXISTS eligibility_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_snapshot TEXT NOT NULL,
  results_summary TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS recently_viewed (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('scholarship','scheme')),
  entity_id INTEGER NOT NULL,
  viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_criteria_entity ON eligibility_criteria(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_scholarships_scope ON scholarships(scope);
CREATE INDEX IF NOT EXISTS idx_schemes_category ON government_schemes(category);
CREATE INDEX IF NOT EXISTS idx_tracker_user ON application_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_user_entity ON document_checklists(user_id, entity_type, entity_id);
`);

const profileColumns = new Set(
  db.prepare('PRAGMA table_info(student_profiles)').all().map((column) => column.name)
);
for (const [column, definition] of [
  ['occupation', 'TEXT'],
  ['student_status', 'TEXT'],
  ['farmer_status', 'TEXT'],
]) {
  if (!profileColumns.has(column)) {
    db.exec(`ALTER TABLE student_profiles ADD COLUMN ${column} ${definition}`);
  }
}

export function parseJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function toNumber(value) {
  if (typeof value === 'bigint') return Number(value);
  return value;
}

export function run(sql, params = []) {
  const result = db.prepare(sql).run(...params);
  return { changes: toNumber(result.changes), lastInsertRowid: toNumber(result.lastInsertRowid) };
}

export function get(sql, params = []) {
  return db.prepare(sql).get(...params);
}

export function all(sql, params = []) {
  return db.prepare(sql).all(...params);
}

export function isSeeded() {
  const row = get('SELECT COUNT(*) AS c FROM scholarships');
  const row2 = get('SELECT COUNT(*) AS c FROM government_schemes');
  return (row?.c || 0) > 0 && (row2?.c || 0) > 0;
}
