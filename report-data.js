import { readFileSync } from 'node:fs';

const queries = readFileSync(new URL('queries.sql', import.meta.url), 'utf8')
  .split(';').map(sql => sql.trim()).filter(Boolean);

export function readReports(db) {
  return queries.map(sql => ({
    title: sql.split('\n')[0].slice(3).trim(),
    rows: db.prepare(sql).all(),
  }));
}
