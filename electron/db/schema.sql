CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS sections_imrad (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nom TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'a_commencer',
  document_type TEXT NOT NULL DEFAULT 'article',
  mots_actuels INTEGER NOT NULL DEFAULT 0,
  mots_objectif INTEGER NOT NULL DEFAULT 0,
  pages_objectif REAL NOT NULL DEFAULT 0,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS pomodoro_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  categorie TEXT NOT NULL,
  duree_min REAL,
  started_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT,
  auteurs TEXT,
  annee INTEGER,
  chemin_pdf TEXT,
  statut TEXT NOT NULL DEFAULT 'a_lire',
  tags TEXT,
  problematique TEXT,
  methodologie TEXT,
  resultats_cles TEXT,
  limites TEXT,
  citations_extraits TEXT,
  cle_citation TEXT,
  bibtex TEXT
);

CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT NOT NULL,
  phase TEXT,
  priorite TEXT,
  statut TEXT NOT NULL DEFAULT 'a_faire',
  date_echeance TEXT,
  source_note_id INTEGER
);

CREATE TABLE IF NOT EXISTS calendar_milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT NOT NULL,
  date TEXT NOT NULL,
  type TEXT
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  contenu TEXT
);

CREATE TABLE IF NOT EXISTS presentation_slides (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ordre INTEGER NOT NULL,
  titre TEXT,
  idees_cles TEXT,
  duree_cible_sec INTEGER
);

INSERT OR IGNORE INTO sections_imrad (id, nom, statut) VALUES
  (1, 'Introduction', 'a_commencer'),
  (2, 'État de l''art', 'a_commencer'),
  (3, 'Méthodologie', 'a_commencer'),
  (4, 'Résultats', 'a_commencer'),
  (5, 'Discussion', 'a_commencer'),
  (6, 'Conclusion', 'a_commencer');
