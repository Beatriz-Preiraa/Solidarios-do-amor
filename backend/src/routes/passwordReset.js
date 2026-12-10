import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { User, PasswordResetToken } from '../models.js';
import { validEmail } from '../utils/authHelpers.js';
import {
  RESET_EXPIRES_MINUTES, RESET_COOLDOWN_MINUTES, RESET_MAX_REQUESTS,
  issueResetToken, hashResetToken, isResetToken, isResetValid, validResetPassword
} from '../utils/passwordReset.js';
import { readMailSettings, sendPasswordReset } from '../services/mail.js';
import { cookieName } from '../middlewares/auth.js';
import { readConfig } from '../config/env.js';

const router = Router();
const message = 'Se existir uma conta ativa para este e-mail, enviaremos instruções de recuperação.';
const requestLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5,
  standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Muitas solicitações. Tente novamente mais tarde.' } });
const resetLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15,
  standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Muitas solicitações. Tente novamente mais tarde.' } });

router.post('/forgot-password', requestLimiter, async (req, res, next) => {
  try {
    const email = req.body?.email;
    if (!validEmail(email)) return res.status(400).json({ error: 'Informe um e-mail válido.' });
    const mail = readMailSettings();
    if (!mail) return res.status(503).json({ error: 'Recuperação por e-mail ainda não configurada. Contate a administração.' });
    const user = await User.findOne({ where: { email: email.toLowerCase().trim(), active: true } });
    if (!user) return res.json({ message });
    // Evita envio repetitivo para a mesma conta, além do limite por IP.
    const recent = await PasswordResetToken.count({ where: { user_id: user.id,
      created_at: { [Op.gte]: new Date(Date.now() - RESET_COOLDOWN_MINUTES * 60000) } } });
    if (recent >= RESET_MAX_REQUESTS) return res.json({ message });
    const token = issueResetToken();
    const entry = await PasswordResetToken.create({ user_id: user.id, token_hash: hashResetToken(token),
      expires_at: new Date(Date.now() + RESET_EXPIRES_MINUTES * 60000), created_at: new Date() });
    try {
      await sendPasswordReset(user.email, token, mail);
    } catch {
      // Descarta token se o provedor falhar. Não registrar token, link ou e-mail.
      await entry.destroy();
      console.warn('E-mail de recuperação não entregue. Verifique o provedor de e-mail.');
    }
    return res.json({ message });
  } catch (error) { next(error); }
});

router.post('/reset-password', resetLimiter, async (req, res, next) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!isResetToken(token) || !validResetPassword(newPassword)) {
      return res.status(400).json({ error: 'Link inválido ou senha fraca. Use pelo menos 12 caracteres com maiúscula, minúscula, número e símbolo.' });
    }
    const hash = hashResetToken(token);
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const result = await sequelize.transaction(async transaction => {
      const record = await PasswordResetToken.findOne({ where: { token_hash: hash },
        transaction, lock: transaction.LOCK.UPDATE });
      if (!isResetValid(record)) return false;
      const user = await User.findByPk(record.user_id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!user || !user.active) return false;
      const now = new Date();
      await user.update({ password_hash: passwordHash, must_change_password: false,
        failed_login_attempts: 0, locked_until: null, token_version: user.token_version + 1 }, { transaction });
      // Todos os links antigos deixam de funcionar após a troca de senha.
      await PasswordResetToken.update({ used_at: now }, { where: { user_id: user.id, used_at: null }, transaction });
      return true;
    });
    if (!result) return res.status(400).json({ error: 'Link expirado ou já utilizado. Solicite um novo.' });
    res.clearCookie(cookieName, { path: '/', httpOnly: true,
      secure: readConfig().production, sameSite: 'lax' });
    res.json({ message: 'Senha redefinida. Faça login com a nova senha.' });
  } catch (error) { next(error); }
});

export default router;
