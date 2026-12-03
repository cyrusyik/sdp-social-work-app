const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const db = new Database(path.join(__dirname, '../social_work_app.db'));
db.pragma('foreign_keys = ON');

function initDb() {
  const schemaPath = path.join(__dirname, '../schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
  console.log('SQLite database ready.');
}

module.exports = { db, initDb };