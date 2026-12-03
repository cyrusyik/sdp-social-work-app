const bcrypt = require('bcryptjs');
const { db, initDb } = require('./db');

initDb();

const staffId = 'SW001';
const name = '陳社工';
const passwordHash = bcrypt.hashSync('123456', 10);

db.prepare(`
  INSERT OR IGNORE INTO staff (staff_id, name, password_hash)
  VALUES (?, ?, ?)
`).run(staffId, name, passwordHash);

console.log('Seeded staff account: SW001 / 123456');