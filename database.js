import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

export function openDatabase(path = process.env.DATABASE_PATH || 'data/wiremit.db') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE');
  try {
    if (!db.prepare("SELECT name FROM sqlite_master WHERE name = 'customers'").get()) {
      for (const file of ['schema.sql', 'seed.sql']) {
        db.exec(readFileSync(new URL(file, import.meta.url), 'utf8'));
      }
    }
    db.exec('COMMIT');
    return db;
  } catch (error) {
    db.exec('ROLLBACK');
    db.close();
    throw error;
  }
}
