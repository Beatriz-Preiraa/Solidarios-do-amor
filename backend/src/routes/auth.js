import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { User, Role } from '../models.js';
import { validEmail, strongPassword, LOCK_LIMIT, LOCK_MINUTES } from '../utils/authHelpers.js';
import { readConfig } from '../config/env.js';
import { cookieName, cookieOptions, createSession, publicUser, requireAuth, requireCsrf } from '../middlewares/auth.js';

const router = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Muitas tentativas. Tente novamente mais tarde.' } });
const generic = 'E-mail ou senha incorretos.';
const passwordHashForTiming = '$2a$12$OoBfxtwg2Px6cIvtie0g3.F7QZpyQXtqhfYZm7RV.rHE8l2Sk9bi2';

router.post('/login', loginLimit, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!validEmail(email) || typeof password !== 'string' || password.length > 128) {
      return res.status(400).json({ error: 'Informe e-mail e senha válidos.' });
    }
    const user = await User.findOne({ where: { email: email.toLowerCase().trim() }, include: Role });
    if (!user) {
      await bcrypt.compare(password, passwordHashForTiming);
      return res.status(401).json({ error: generic });
    }
    if (!user.active) return res.status(401).json({ error: generic });
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return res.status(429).json({ error: 'Acesso temporariamente bloqueado. Tente mais tarde.' });
    }
    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      const attempts = (user.failed_login_attempts || 0) + 1;
      await user.update({ failed_login_attempts: attempts >= LOCK_LIMIT ? 0 : attempts,
        locked_until: attempts >= LOCK_LIMIT ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000) : null });
      return res.status(401).json({ error: generic });
    }
    await user.update({ failed_login_attempts: 0, locked_until: null });
    const { token, csrf } = createSession(user);
    res.cookie(cookieName, token, cookieOptions);
    res.json({ user: publicUser(user), csrfToken: csrf });
  } catch (error) { next(error); }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user), csrfToken: req.csrf }));

router.post('/logout', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    await req.user.increment('token_version');
    res.clearCookie(cookieName, { path: '/', httpOnly: true, secure: readConfig().production, sameSite: 'lax' });
    res.json({ message: 'Você saiu da sua conta.' });
  } catch (error) { next(error); }
});

router.post('/change-password', requireAuth, requireCsrf, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || !strongPassword(newPassword)) {
      return res.status(400).json({ error: 'Nova senha: mínimo 12 caracteres, incluindo maiúscula, minúscula, número e símbolo.' });
    }
    if (!(await bcrypt.compare(currentPassword, req.user.password_hash))) {
      return res.status(400).json({ error: 'Senha atual inválida.' });
    }
    if (currentPassword === newPassword) return res.status(400).json({ error: 'Escolha uma senha diferente da anterior.' });
    const hash = await bcrypt.hash(newPassword, 12);
    await req.user.update({ password_hash: hash, must_change_password: false, token_version: req.user.token_version + 1 });
    res.clearCookie(cookieName, { path: '/', httpOnly: true, secure: readConfig().production, sameSite: 'lax' });
    res.json({ message: 'Senha atualizada. Faça login novamente.' });
  } catch (error) { next(error); }
});
export default router;
