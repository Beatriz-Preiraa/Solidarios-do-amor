// Validações compartilhadas. Nunca confiar em campos enviados pelo navegador.
export function cleaned(value, max = 250, required = false) {
  if (typeof value !== 'string') {
    if (required) throw new Error('Preencha todos os campos obrigatórios.');
    return '';
  }
  const text = value.trim();
  if (text.length > max || (required && !text)) throw new Error('Campo vazio ou acima do tamanho permitido.');
  return text;
}
export function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 190; }
export function donorData(body) {
  const name = cleaned(body?.name, 150, true);
  const email = cleaned(body?.email || '', 190).toLowerCase();
  const phone = cleaned(body?.phone || '', 30);
  const notes = cleaned(body?.notes || '', 3000);
  if (email && !validEmail(email)) throw new Error('E-mail inválido.');
  if (phone && !/^[0-9()+. \-]{8,30}$/.test(phone)) throw new Error('Telefone inválido.');
  if (typeof body?.consent !== 'boolean') throw new Error('Informe o consentimento explicitamente.');
  return { name, email: email || null, phone: phone || null, notes: notes || null, consent: body.consent };
}
export function projectData(body) {
  const title = cleaned(body?.title, 190, true);
  const slug = cleaned(body?.slug || '', 190) || title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Slug inválido.');
  const status = body?.status === 'publicado' ? 'publicado' : 'rascunho';
  return { title, slug, status, description: cleaned(body?.description, 5000), category: cleaned(body?.category,100), objective: cleaned(body?.objective,1500), audience: cleaned(body?.audience,250), results: cleaned(body?.results,2500) };
}
export function pageNumber(value, fallback = 1) { const n = Number(value); return Number.isInteger(n) && n > 0 ? Math.min(n,10000) : fallback; }
export function validId(value) { const n=Number(value); return Number.isSafeInteger(n) && n > 0 ? n : null; }
export function testimonialData(body) {
  const author_name = cleaned(body?.author_name, 150, true);
  const quote = cleaned(body?.quote, 2000, true);
  const authorization_reference = cleaned(body?.authorization_reference, 250);
  const authorized = body?.authorized === true;
  const is_public = body?.is_public === true;
  if (is_public && (!authorized || !authorization_reference)) throw new Error('Publicação exige autorização comprovada.');
  return { author_name, quote, authorization_reference: authorization_reference || null, authorized, is_public,
    authorized_at: authorized ? new Date() : null };
}
