import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { strongPassword } from './authHelpers.js';

export const RESET_EXPIRES_MINUTES = 30;
export const RESET_COOLDOWN_MINUTES = 15;
export const RESET_MAX_REQUESTS = 3;
export function issueResetToken() { return randomBytes(32).toString('hex'); }
export function hashResetToken(token) { return createHash('sha256').update(token).digest('hex'); }
export function isResetToken(token) { return typeof token === 'string' && /^[0-9a-f]{64}$/.test(token); }
export function validResetPassword(password) { return strongPassword(password) && password.length <= 128; }
export function isResetValid(record, now = new Date()) {
  return !!record && !record.used_at && new Date(record.expires_at) > now;
}
// Evita acidentalmente comparar hash de token com texto sem formato consistente.
export function sameHash(a, b) {
  return typeof a === 'string' && typeof b === 'string' && /^[0-9a-f]{64}$/.test(a) &&
    /^[0-9a-f]{64}$/.test(b) && timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}
