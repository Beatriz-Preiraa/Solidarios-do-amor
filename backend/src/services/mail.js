// Envio transacional opcional pela API HTTPS da Resend (sem dependências extras).
// Nunca coloque a chave no frontend nem registre token/link de redefinição em logs.
export function readMailSettings() {
  const key = process.env.RESEND_API_KEY?.trim() || '';
  const from = process.env.MAIL_FROM?.trim() || '';
  const site = process.env.PUBLIC_SITE_URL?.trim() || '';
  const url = (() => { try { return new URL(site); } catch { return null; } })();
  const safeSite = url && !url.username && !url.password && !url.search && !url.hash &&
    (url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' &&
      url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname)));
  const fromOk = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(from) ||
    /^[^\r\n<>]+ <[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>$/.test(from);
  if (!key || !fromOk || !safeSite) return null;
  return { key, from, site: url.origin };
}

export async function sendPasswordReset(to, token, settings = readMailSettings(), request = fetch) {
  if (!settings) throw new Error('email_not_configured');
  const link = new URL('/admin/redefinir-senha', settings.site);
  link.searchParams.set('token', token);
  // A URL é enviada por e-mail, não devolvida pela API e nunca incluída em logs.
  const result = await request('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.key}` },
    body: JSON.stringify({
      from: settings.from,
      to: [to],
      subject: 'Solidários do Amor — redefinição de senha',
      text: `Solicitaram uma nova senha para sua conta. Para redefinir, acesse o link abaixo em até 30 minutos:\n\n${link.toString()}\n\nSe você não solicitou, ignore esta mensagem.`,
    }),
    signal: AbortSignal.timeout(10000)
  });
  if (!result.ok) throw new Error('email_provider_error');
}
