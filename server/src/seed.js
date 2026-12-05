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