import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import passwordResetRoutes from './routes/passwordReset.js';
import photoRoutes from './routes/photos.js';
import raffleRoutes from './routes/raffle.js';
import publicSiteRoutes from './routes/publicSite.js';
import adminCrmRoutes from './routes/adminCrm.js';
import operationsRoutes from './routes/operations.js';
import integratedCrmRoutes from './routes/integratedCrm.js';
import { readConfig } from './config/env.js';

const config = readConfig();
const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: config.origin, credentials: true }));

// Bloqueia solicitações POST/PATCH/PUT/DELETE vindas de outras origens.
// O endpoint de login exige JSON; formulários HTML não podem simular essa chamada.
app.use((req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  if (req.get('origin') !== config.origin) return res.status(403).json({ error: 'Origem não autorizada.' });
  if (!req.is('application/json')) return res.status(415).json({ error: 'Envie JSON.' });
  next();
});
// Fotos são a única operação com limite ampliado para a prévia WebP enviada pelo navegador.
app.use('/api/v1/admin/photos', express.json({ limit: '2.2mb' }));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.get('/api/v1/health', (req, res) => res.json({ status: 'ok', message: 'API Solidários do Amor' }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/auth', passwordResetRoutes);
app.use('/api/v1', photoRoutes);
app.use('/api/v1', raffleRoutes);
app.use('/api/v1', publicSiteRoutes);
app.use('/api/v1', adminCrmRoutes);
app.use('/api/v1', operationsRoutes);
app.use('/api/v1', integratedCrmRoutes);
app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));
app.use((err, req, res, next) => {
  // Respostas nunca mostram stack trace ou dados pessoais.
  if (!config.production) console.error('Erro interno na API:', err.name);
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Arquivo enviado é muito grande.' });
  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'JSON inválido.' });
  res.status(500).json({ error: 'Não foi possível completar a operação.' });
});
export default app;
