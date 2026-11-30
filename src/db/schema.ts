// Schéma SQL de la base SQLite. Exécuté une seule fois à l'initialisation.
// On garde une structure relationnelle classique : un projet possède
// plusieurs items de budget, sous-tâches et événements (clés étrangères).
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS projects (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  description     TEXT,
  status          TEXT NOT NULL,
  comment         TEXT,
  ease            INTEGER NOT NULL,
  priority        TEXT NOT NULL,
  progress        INTEGER NOT NULL DEFAULT 0,
  auto_progress   INTEGER NOT NULL DEFAULT 0,
  budget_total    REAL NOT NULL DEFAULT 0,
  budget_paid     REAL NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS budget_items (
  id          TEXT PRIMARY KEY,
  project_id  TEXT NOT NULL,
  label       TEXT NOT NULL,
  amount      REAL NOT NULL DEFAULT 0,
  done        INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS subtodos (
  id          TEXT PRIMARY KEY,
  project_id  TEXT NOT NULL,
  label       TEXT NOT NULL,
  done        INTEGER NOT NULL DEFAULT 0,
  ease        INTEGER NOT NULL,
  priority    TEXT NOT NULL,
  position    INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS events (
  id          TEXT PRIMARY KEY,
  project_id  TEXT NOT NULL,
  label       TEXT NOT NULL,
  date        TEXT NOT NULL,
  note        TEXT,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bank (
  id          INTEGER PRIMARY KEY CHECK (id = 1),
  balance     REAL NOT NULL DEFAULT 0,
  updated_at  TEXT NOT NULL
);
`
