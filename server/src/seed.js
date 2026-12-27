const bcrypt = require('bcryptjs');
const { db, initDb } = require('./db');

initDb();

const sampleStaff = [
  ['SW001', '陳社工', '123456'],
  ['SW002', '林社工', '234567'],
  ['SW003', '張督導', '345678'],
];

const insertStaff = db.prepare(`
  INSERT OR IGNORE INTO staff (staff_id, name, password_hash)
  VALUES (?, ?, ?)
`);

for (const [staffId, name, password] of sampleStaff) {
  insertStaff.run(staffId, name, bcrypt.hashSync(password, 10));
}

console.log('Seeded staff accounts: SW001, SW002, SW003');

const sampleClients = [
  ['陳大文', 'CHAN TAI MAN'],
  ['陳小明', 'CHAN SIU MING'],
  ['陳美儀', 'CHAN MEI YI'],
  ['陳家豪', 'CHAN KA HO'],
  ['陳志偉', 'CHAN CHI WAI'],
  ['李美玲', 'LEE MEI LING'],
  ['黃子軒', 'WONG TSZ HIN'],
];

const insertClientIfMissing = db.prepare(`
  INSERT INTO clients (name_zh, name_en)
  SELECT ?, ?
  WHERE NOT EXISTS (
    SELECT 1 FROM clients WHERE name_zh = ? AND name_en = ?
  )
`);

for (const [nameZh, nameEn] of sampleClients) {
  insertClientIfMissing.run(nameZh, nameEn, nameZh, nameEn);
}

console.log('Seeded sample clients.');