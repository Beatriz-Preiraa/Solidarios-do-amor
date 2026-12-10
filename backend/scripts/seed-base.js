import bcrypt from 'bcryptjs';
import { sequelize } from '../src/config/database.js';
import { User, Role } from '../src/models.js';
import { validEmail, strongPassword } from '../src/utils/authHelpers.js';

const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || '';
async function main() {
  if (!validEmail(email) || !strongPassword(password) || /exemplo|substituir|trocar/i.test(email + password)) {
    throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD válidos e fortes somente no backend/.env.');
  }
  await sequelize.authenticate();
  for (const name of ['admin', 'gestor', 'editor']) await Role.findOrCreate({ where: { name } });
  const role = await Role.findOne({ where: { name: 'admin' } });
  const count = await User.count({ where: { role_id: role.id } });
  if (count > 0) { console.log('Já existe um administrador. Seed não altera usuários existentes.'); return; }
  await User.create({ name: 'Admin inicial', email, password_hash: await bcrypt.hash(password, 12),
    role_id: role.id, active: true, must_change_password: true });
  console.log('Administrador inicial criado. A senha deverá ser trocada no primeiro acesso.');
}
main().catch(() => { console.error('Não foi possível criar o administrador. Confira migrations e variáveis de ambiente.'); process.exitCode=1; })
.finally(() => sequelize.close());
