
import 'dotenv/config';

export function readConfig() {
  const env = process.env;
  const production = env.NODE_ENV === 'production';
  const required = ['DATABASE_URL', 'CORS_ORIGIN', 'JWT_SECRET'];

  for (const key of required) {
    if (!env[key]) throw new Error(`Falta configuração obrigatória: ${key}`);
  }

  if (env.JWT_SECRET.length < 32 || /substituir|trocar|exemplo|change/i.test(env.JWT_SECRET)) {
    throw new Error('Configure um JWT_SECRET seguro, com ao menos 32 caracteres.');
  }

  if (!/^postgres(ql)?:\/\//i.test(env.DATABASE_URL)) {
    throw new Error('DATABASE_URL deve ser uma conexão PostgreSQL do Supabase.');
  }

  if (production && !env.CORS_ORIGIN.startsWith('https://')) {
    throw new Error('Em produção, CORS_ORIGIN deve utilizar HTTPS.');
  }

  const supabaseUrl = (env.SUPABASE_URL || '').replace(/\/$/, '');
  const supabaseServiceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY || '';
  const supabaseStorageBucket = env.SUPABASE_STORAGE_BUCKET || 'ong-gallery';

  if (production && (!supabaseUrl || !supabaseServiceRoleKey)) {
    throw new Error('Configure Supabase para armazenamento de fotos em produção.');
  }

  const pagbankAccessToken = env.PAGBANK_ACCESS_TOKEN || '';
  const pagbankApiBaseUrl = (env.PAGBANK_API_BASE_URL || 'https://sandbox.api.pagseguro.com').replace(/\/$/, '');
  const pagbankWebhookUrl = env.PAGBANK_WEBHOOK_URL || '';

  if (pagbankApiBaseUrl !== 'https://sandbox.api.pagseguro.com' &&
      pagbankApiBaseUrl !== 'https://api.pagseguro.com') {
    throw new Error('URL da API PagBank não reconhecida.');
  }

  return {
    production,
    port: Number(env.PORT || 3000),
    databaseUrl: env.DATABASE_URL,
    databaseSsl: env.DATABASE_SSL !== 'false',
    origin: env.CORS_ORIGIN,
    jwtSecret: env.JWT_SECRET,
    supabaseUrl,
    supabaseServiceRoleKey,
    supabaseStorageBucket,
    pagbankAccessToken,
    pagbankApiBaseUrl,
    pagbankWebhookUrl
  };
}
