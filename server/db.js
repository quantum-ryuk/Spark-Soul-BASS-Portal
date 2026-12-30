import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const configuredPath = process.env.DATABASE_PATH || './data/spark-souls.sqlite';
const databasePath = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.resolve(here, '..', configuredPath);
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

export const db = new Database(databasePath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'APPLICANT',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  discipline TEXT NOT NULL,
  expertise TEXT NOT NULL,
  experience TEXT NOT NULL,
  motivation TEXT NOT NULL,
  portfolio_url TEXT,
  availability TEXT,
  consent_at TEXT NOT NULL,
  assessment_version TEXT,
  status TEXT NOT NULL DEFAULT 'ASSESSMENT_PENDING',
  reviewer_score INTEGER,
  reviewer_notes TEXT,
  assigned_role TEXT,
  assigned_division TEXT,
  assigned_project TEXT,
  bass_code TEXT UNIQUE,
  activation_token_hash TEXT,
  activation_expires_at TEXT,
  submitted_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assessment_submissions (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  answers_json TEXT NOT NULL,
  ai_disclosure TEXT NOT NULL,
  objective_score INTEGER NOT NULL DEFAULT 0,
  objective_total INTEGER NOT NULL DEFAULT 0,
  assessment_version TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewer_score INTEGER,
  reviewer_notes TEXT,
  reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS assessment_drafts (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  bass_code TEXT NOT NULL UNIQUE,
  member_role TEXT NOT NULL,
  division TEXT NOT NULL,
  assigned_project TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING_ACTIVATION',
  activated_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assessment_application_date ON assessment_submissions(application_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_created ON applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
`);

export function audit(actorUserId, action, targetType, targetId, metadata = {}) {
  db.prepare(`
    INSERT INTO audit_logs (id, actor_user_id, action, target_type, target_id, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    randomUUID(),
    actorUserId || null,
    action,
    targetType,
    targetId || null,
    JSON.stringify(metadata),
  );
}

