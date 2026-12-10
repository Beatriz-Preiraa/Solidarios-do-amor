import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { User, Role } from '../models.js';
import { readConfig } from '../config/env.js';

const { jwtSecret, production } = readConfig();
export const cookieName = production ? '__Host-solidarios-session' : 'solidarios-session';
export const cookieOptions = { httpOnly: true, secure: production, sameSite: 'lax', path: '/', maxAge: 4 * 60 * 60 * 1000 };

export function createSession(user) {
  const csrf = crypto.randomBytes(32).toString('hex');
  const token = jwt.sign({ uid: user.id, ver: user.token_version, csrf }, jwtSecret, { expiresIn: '4h' });
  return { token, csrf };
}
export async function getSessionUser(req) {
  const token = req.cookies?.[cookieName];
  if (!token) return null;
  try {
    const data = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    if (!Number.isInteger(data.uid) || !Number.isInteger(data.ver) || typeof data.csrf !== 'string') return null;
    const user = await User.findByPk(data.uid, { include: Role });
    if (!user || !user.active || user.token_version !== data.ver) return null;
    return { user, csrf: data.csrf };
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' || error.name === 'NotBeforeError') return null;
    throw error;
  }
}
export async function requireAuth(req, res, next) {
  try {
    const session = await getSessionUser(req);
    if (!session) return res.status(401).json({ error: 'Sessão inválida. Faça login novamente.' });
    req.user = session.user;
    req.csrf = session.csrf;
    next();
  } catch (error) { next(error); }
}
export function requireCsrf(req, res, next) {
  const header = req.get('X-CSRF-Token');
  if (!header || !/^[0-9a-f]{64}$/.test(header) || !req.csrf || header.length !== req.csrf.length ||
      !crypto.timingSafeEqual(Buffer.from(header), Buffer.from(req.csrf))) {
    return res.status(403).json({ error: 'Token de segurança ausente ou inválido.' });
  }
  next();
}
export function requireRole(...allowed) {
  return (req, res, next) => {
    if (req.user.must_change_password) return res.status(403).json({ error: 'Troque sua senha antes de continuar.', code: 'CHANGE_PASSWORD' });
    if (!allowed.includes(req.user.role.name)) return res.status(403).json({ error: 'Sem permissão para este recurso.' });
    next();
  };
}
export function publicUser(user) {
  return { id: user.id, name: user.name, role: user.role.name, mustChangePassword: user.must_change_password };
}
