// Funções simples para manter a validação legível e facilitar os testes.
export function validEmail(value) {
  return typeof value === 'string' && value.length <= 190 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
export function strongPassword(value) {
  return typeof value === 'string' && value.length >= 12 && value.length <= 72 &&
    /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);
}
export const LOCK_LIMIT = 5;
export const LOCK_MINUTES = 15;
