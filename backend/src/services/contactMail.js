import { readMailSettings } from './mail.js';

// Notificação opcional: o banco continua sendo a fonte de registro do contato.
// Nunca envia notificação sem endereço de recebimento configurado.
export async function notifyContactSaved(message, request = fetch) {
  const mail = readMailSettings();
  const to = process.env.CONTACT_NOTIFY_EMAIL?.trim();
  if (!mail || !to || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)) return false;
  const result = await request('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mail.key}` },
    body: JSON.stringify({
      from: mail.from, to: [to],
      subject: 'Solidários do Amor — nova mensagem de contato',
      text: 'Uma nova mensagem foi registrada no sistema. Acesse o painel administrativo para consultar os dados. Não responda a esta notificação.'
    }),
    signal: AbortSignal.timeout(10000)
  });
  return result.ok;
}
