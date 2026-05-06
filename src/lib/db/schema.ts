import type Database from 'better-sqlite3'

export function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS partners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      company_limit INTEGER NOT NULL DEFAULT 10,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      cif_vat TEXT NOT NULL,
      person_type TEXT NOT NULL CHECK(person_type IN ('J','F')),
      access_email TEXT NOT NULL,
      billing_email TEXT NOT NULL,
      address TEXT NOT NULL,
      province TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      signer_email TEXT NOT NULL,
      signer_phone TEXT NOT NULL,
      legal_rep_name TEXT NOT NULL,
      legal_rep_dni TEXT NOT NULL,
      legal_rep_address TEXT,
      status TEXT NOT NULL DEFAULT 'pendiente'
        CHECK(status IN ('pendiente','aprobada','en_proceso','completada','error','rechazada')),
      error_step INTEGER,
      error_message TEXT,
      rejection_reason TEXT,
      approved_by TEXT,
      approved_at TEXT,
      cegid_company_id TEXT,
      cegid_credential_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS process_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_id INTEGER NOT NULL,
      step INTEGER NOT NULL,
      step_name TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('success','error','pending')),
      message TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (request_id) REFERENCES requests(id)
    );
  `)

  // Migration: add partner_id to requests if it doesn't exist yet
  const cols = db.prepare("PRAGMA table_info(requests)").all() as Array<{ name: string }>
  if (!cols.some((c) => c.name === 'partner_id')) {
    db.exec('ALTER TABLE requests ADD COLUMN partner_id INTEGER REFERENCES partners(id)')
  }
}
