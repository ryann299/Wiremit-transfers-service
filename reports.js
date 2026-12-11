import { openDatabase } from './database.js';
import { readReports } from './report-data.js';

const db = openDatabase();
try {
  for (const { title, rows } of readReports(db)) {
    console.log(title);
    console.table(rows);
  }
} finally {
  db.close();
}
