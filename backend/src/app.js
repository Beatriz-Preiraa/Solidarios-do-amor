
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import authRoutes from './routes/auth.js';
import passwordResetRoutes from './routes/passwordReset.js';
import photoRoutes from './routes/photos.js';
import bannerRoutes from './routes/banners.js';
import raffleRoutes from './routes/raffle.js';
import publicSiteRoutes from './routes/publicSite.js';
import adminCrmRoutes from './routes/adminCrm.js';
import operationsRoutes from './routes/operations.js';
import integratedCrmRoutes from './routes/integratedCrm.js';
import pagbankWebhookRoutes from './routes/pagbankWebhook.js';
import donationsRoutes from './routes/donations.js';

import { readConfig } from './config/env.js';

const config = readConfig();
const app = express();

const publicDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../public'
);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: config.origin, credentials: true }));

// Webhook PagBank: recebe o corpo original para validar a assinatura.
app.use('/api/v1', pagbankWebhookRoutes);

// Bloqueia solicitações de alteração vindas de outras origens.
app.use((req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return next();
  }

  if (req.get('origin') !== config.origin) {
    return res.status(403).json({ error: 'Origem não autorizada.' });
  }

  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'Envie JSON.' });
  }

  next();
});

// Limite ampliado para imagens enviadas pelo navegador.
app.use('/api/v1/admin/photos', express.json({ limit: '2.2mb' }));
app.use('/api/v1/admin/banners', express.json({ limit: '2.2mb' }));

app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.use('/api/v1', donationsRoutes);

app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API Solidários do Amor'
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/auth', passwordResetRoutes);

app.use('/api/v1', photoRoutes);
app.use('/api/v1', bannerRoutes);
app.use('/api/v1', raffleRoutes);
app.use('/api/v1', publicSiteRoutes);
app.use('/api/v1', adminCrmRoutes);
app.use('/api/v1', operationsRoutes);
app.use('/api/v1', integratedCrmRoutes);

// Rotas inexistentes da API retornam 404 em JSON.
app.use('/api/v1', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

// Entrega os arquivos compilados do React.
app.use(express.static(publicDir));

// Permite navegação direta e atualização das páginas React.
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Tratamento centralizado de erros.
app.use((err, req, res, next) => {
  if (!config.production) {
    console.error('Erro interno na API:', err.name);
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'Arquivo enviado é muito grande.'
    });
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      error: 'JSON inválido.'
    });
  }

  res.status(500).json({
    error: 'Não foi possível completar a operação.'
  });
});

export default app;
