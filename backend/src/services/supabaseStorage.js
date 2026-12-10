import { readConfig } from '../config/env.js';

const config = readConfig();
const enabled = Boolean(config.supabaseUrl && config.supabaseServiceRoleKey);

function endpoint(path = '') {
  return `${config.supabaseUrl}/storage/v1${path}`;
}
function headers(extra = {}) {
  return {
    apikey: config.supabaseServiceRoleKey,
    Authorization: `Bearer ${config.supabaseServiceRoleKey}`,
    ...extra
  };
}

export function isSupabaseStorageEnabled() {
  return enabled;
}

export async function uploadPhotoObject(filename, buffer, mime) {
  if (!enabled) throw new Error('Supabase Storage não está configurado.');
  const response = await fetch(endpoint(`/object/${encodeURIComponent(config.supabaseStorageBucket)}/${encodeURIComponent(filename)}`), {
    method: 'POST',
    headers: headers({ 'Content-Type': mime, 'x-upsert': 'false' }),
    body: buffer
  });
  if (!response.ok) throw new Error(`Falha ao enviar imagem ao Supabase Storage (${response.status}).`);
}

export async function downloadPhotoObject(filename) {
  if (!enabled) throw new Error('Supabase Storage não está configurado.');
  const response = await fetch(endpoint(`/object/${encodeURIComponent(config.supabaseStorageBucket)}/${encodeURIComponent(filename)}`), {
    method: 'GET', headers: headers()
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Falha ao buscar imagem no Supabase Storage (${response.status}).`);
  return Buffer.from(await response.arrayBuffer());
}

export async function deletePhotoObject(filename) {
  if (!enabled || !filename) return;
  const response = await fetch(endpoint(`/object/${encodeURIComponent(config.supabaseStorageBucket)}`), {
    method: 'DELETE',
    headers: headers({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ prefixes: [filename] })
  });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Falha ao excluir imagem do Supabase Storage (${response.status}).`);
  }
}
