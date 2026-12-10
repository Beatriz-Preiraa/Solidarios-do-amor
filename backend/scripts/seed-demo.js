// Dados claramente fictícios, só com opt-in explícito em ambiente local.
import { sequelize } from '../src/config/database.js';

async function main() {
  if (process.env.NODE_ENV === 'production' || process.env.ALLOW_DEMO_SEED !== 'SIM') {
    throw new Error('Seed demo bloqueado. Em desenvolvimento, configure ALLOW_DEMO_SEED=SIM apenas para dados fictícios.');
  }
  await sequelize.authenticate();
  await sequelize.query(`INSERT INTO categories (name, slug, created_at)
    VALUES ('Dados de demonstração — Categoria de teste', 'demo-categoria-de-teste', NOW())
    ON CONFLICT (slug) DO NOTHING`);
  await sequelize.query(`INSERT INTO projects (title, slug, description, status, created_at, updated_at)
    VALUES ('Dados de demonstração — Projeto fictício', 'demo-projeto-ficticio',
      'Exemplo técnico. Não representa ações ou resultados da ONG.', 'rascunho', NOW(), NOW())
    ON CONFLICT (slug) DO NOTHING`);
  console.log('Dados de demonstração inseridos em modo rascunho. Nunca publicar como reais.');
}
main().catch(() => { console.error('Seed demo não executado. Verifique o ambiente e a migração 003.'); process.exitCode = 1; })
  .finally(() => sequelize.close());
