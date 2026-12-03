const Database = require('better-sqlite3')
const fs = require('fs')
const path = require('path')

function ensureColumn(db, table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all()
  if (!columns.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
  }
}

function runMigrations(db) {
  // schema.sql's CREATE TABLE IF NOT EXISTS only applies to brand-new databases;
  // a column added to an existing table needs an explicit, idempotent migration.
  ensureColumn(db, 'sections_imrad', 'document_type', "TEXT NOT NULL DEFAULT 'article'")
}

function openDb(dbPath) {
  const db = new Database(dbPath)
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
  db.exec(schema)
  runMigrations(db)
  return db
}

function getSetting(db, key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key)
  return row ? row.value : null
}

function setSetting(db, key, value) {
  db.prepare(
    'INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value'
  ).run(key, value)
}

module.exports = { openDb, getSetting, setSetting, runMigrations }
