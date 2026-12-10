import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { sequelize } from '../src/config/database.js';

const folder = join(dirname(fileURLToPath(import.meta.url)), '../migrations');

try {
  await sequelize.authenticate();
  await sequelize.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(190) PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  const applied = await sequelize.query('SELECT name FROM schema_migrations');
  const finished = new Set(applied[0].map(row => row.name));

  for (const filename of (await fs.readdir(folder)).filter(name => name.endsWith('.sql')).sort()) {
    if (finished.has(filename)) {
      console.log('Já aplicada:', filename);
      continue;
    }
    const sql = (await fs.readFile(join(folder, filename), 'utf8'))
      .replace(/^--.*$/gm, '')
      .split(';').map(statement => statement.trim()).filter(Boolean);
    await sequelize.transaction(async transaction => {
      for (const statement of sql) await sequelize.query(statement, { transaction });
      await sequelize.query(
        'INSERT INTO schema_migrations (name, applied_at) VALUES (:name, CURRENT_TIMESTAMP)',
        { replacements: { name: filename }, transaction }
      );
    });
    console.log('Migração aplicada:', filename);
  }
  console.log('Migrações PostgreSQL concluídas.');
} catch (error) {
  console.error('Erro ao aplicar migrations PostgreSQL:', error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
