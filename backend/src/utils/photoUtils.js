const TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};
export const PHOTO_MAX_BYTES = 1.5 * 1024 * 1024;
export const PHOTO_PROJECTS = ['cesta', 'lanche', 'gestacao', 'natal', 'idosos', 'equipe'];

// Somente imagens com assinatura binária correta, nunca SVG ou HTML.
export function parsePhotoData(value) {
  if (typeof value !== 'string' || value.length > 2.1 * 1024 * 1024) throw new Error('Foto inválida ou muito grande.');
  const matched = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!matched || matched[2].length % 4 !== 0) throw new Error('Envie uma imagem JPG, PNG ou WebP válida.');
  const mime = matched[1];
  const buffer = Buffer.from(matched[2], 'base64');
  if (!buffer.length || buffer.length > PHOTO_MAX_BYTES) throw new Error('A foto precisa ter no máximo 1,5 MB.');
  let signature = false;
  if (mime === 'image/jpeg') signature = buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === 'image/png') signature = buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mime === 'image/webp') signature = buffer.subarray(0,4).toString() === 'RIFF' && buffer.subarray(8,12).toString() === 'WEBP';
  if (!signature) throw new Error('O arquivo não corresponde ao tipo de imagem informado.');
  return { mime, extension: TYPES[mime], buffer };
}

export function validatePhotoFields(body) {
  const project = body?.project;
  const title = body?.title;
  const alt = body?.alt;
  if (!PHOTO_PROJECTS.includes(project) || typeof title !== 'string' || !title.trim() || title.trim().length > 85 ||
      typeof alt !== 'string' || !alt.trim() || alt.trim().length > 180) {
    throw new Error('Informe categoria, título (até 85) e descrição acessível (até 180).');
  }
  if (typeof body?.approved !== 'boolean') throw new Error('Informe se a publicação foi autorizada.');
  const authorization_reference = typeof body.authorization_reference === 'string'
    ? body.authorization_reference.trim() : '';
  if (authorization_reference.length > 250) throw new Error('Referência de autorização inválida.');
  if (body.approved && !authorization_reference) throw new Error('Publicação exige referência documental de autorização.');
  return { project, title: title.trim(), alt_text: alt.trim(), approved: body.approved,
    authorization_reference: authorization_reference || null };
}

export function validateRaffleSettings(body) {
  if (typeof body?.enabled !== 'boolean' || typeof body?.confirmed !== 'boolean') {
    throw new Error('Informe situação e confirmação da autorização.');
  }
  const text = typeof body.url === 'string' ? body.url.trim() : '';
  let url = null;
  if (text) {
    if (text.length > 2048 || /[\u0000-\u001f\s]/.test(text)) throw new Error('Endereço de rifa inválido.');
    try {
      const parsed = new URL(text);
      if (parsed.protocol !== 'https:' || !parsed.hostname.includes('.') || parsed.username || parsed.password) throw Error();
      url = parsed.href;
    } catch { throw new Error('O endereço precisa ser HTTPS válido, sem senha.'); }
  }
  if (body.enabled && (!url || !body.confirmed)) throw new Error('Para ativar, informe o endereço HTTPS e confirme a autorização da ONG.');
  return { enabled: body.enabled, confirmed: body.confirmed, url };
}
