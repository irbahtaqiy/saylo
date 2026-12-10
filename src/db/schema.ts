export const DATABASE_VERSION = 1;

// Versioned SQLite schema initialized via PRAGMA user_version on native devices.
export const MIGRATION_V1_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS learner_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  display_name TEXT NOT NULL DEFAULT 'Learner',
  native_language TEXT NOT NULL DEFAULT 'global',
  age_group TEXT NOT NULL DEFAULT '18_35',
  goals_json TEXT NOT NULL DEFAULT '["everyday"]',
  daily_minutes INTEGER NOT NULL DEFAULT 10,
  cefr_level TEXT NOT NULL DEFAULT 'A1',
  font_scale TEXT NOT NULL DEFAULT 'standard',
  theme_mode TEXT NOT NULL DEFAULT 'light',
  reduced_motion INTEGER NOT NULL DEFAULT 0,
  onboarding_completed INTEGER NOT NULL DEFAULT 0,
  total_xp INTEGER NOT NULL DEFAULT 0,
  current_streak INTEGER NOT NULL DEFAULT 0,
  last_active_date TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  lesson_id TEXT PRIMARY KEY NOT NULL,
  unit_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('not_started', 'in_progress', 'completed')),
  best_accuracy REAL NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  completed_at INTEGER,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS srs_cards (
  card_id TEXT PRIMARY KEY NOT NULL,
  unit_id TEXT NOT NULL,
  term TEXT NOT NULL,
  meaning TEXT NOT NULL,
  example_sentence TEXT NOT NULL,
  phonetic TEXT,
  grammar_tag TEXT NOT NULL,
  difficulty REAL NOT NULL DEFAULT 5.0,
  stability REAL NOT NULL DEFAULT 0.4,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL CHECK (state IN ('new', 'learning', 'review', 'relearning')),
  last_reviewed_at INTEGER,
  due_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS mistake_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lesson_id TEXT NOT NULL,
  challenge_id TEXT NOT NULL,
  card_id TEXT,
  user_answer TEXT NOT NULL,
  expected_answer TEXT NOT NULL,
  grammar_tip_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_activity (
  activity_date TEXT PRIMARY KEY NOT NULL,
  minutes_studied INTEGER NOT NULL DEFAULT 0,
  lessons_completed INTEGER NOT NULL DEFAULT 0,
  reviews_completed INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_srs_due ON srs_cards(due_at);
CREATE INDEX IF NOT EXISTS idx_srs_unit ON srs_cards(unit_id);
`;
