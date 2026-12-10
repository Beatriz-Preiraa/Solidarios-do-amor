import app from './app.js';
import { sequelize } from './config/database.js';
import { readConfig } from './config/env.js';

async function main() {
  await sequelize.authenticate();
  app.listen(readConfig().port, () => console.log(`API ativa na porta ${readConfig().port}`));
}
main().catch(() => { console.error('Não foi possível conectar a API ao PostgreSQL do Supabase. Confira backend/.env e as migrations.'); process.exit(1); });
