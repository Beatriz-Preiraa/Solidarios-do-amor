const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

export function assetUrl(path) { return `${API_BASE}${path.replace(/^\/api\/v1/, '')}`; }

// Cookies de sessão são httpOnly; o navegador os envia, mas o JS não os lê.
export async function api(path, options = {}, csrf = '') {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: { 'Content-Type': 'application/json', ...(csrf ? { 'X-CSRF-Token': csrf } : {}), ...(options.headers || {}) }
  });
  let result = {};
  try { result = await response.json(); } catch { /* servidor pode estar desligado */ }
  if (!response.ok) {
    const error = new Error(result.error || 'Não foi possível acessar a API.');
    error.status = response.status;
    throw error;
  }
  return result;
}
