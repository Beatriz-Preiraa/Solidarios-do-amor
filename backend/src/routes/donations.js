
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { randomBytes } from 'node:crypto';
import { Donation, Donor } from '../models.js';

const router = Router();

const donationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Muitas tentativas. Tente novamente mais tarde.' }
});

function getConfig() {
  const token = process.env.PAGBANK_ACCESS_TOKEN;
  const baseUrl = (process.env.PAGBANK_API_BASE_URL || 'https://sandbox.api.pagseguro.com').replace(/\/$/, '');

  if (!token) throw new Error('PagBank não configurado no servidor.');

  return { token, baseUrl };
}


async function pagbankRequest(path, options = {}) {
  const { token, baseUrl } = getConfig();

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const responseText = await response.text();

  let data = {};
  try {
    data = JSON.parse(responseText);
  } catch {
    data = { response: responseText.slice(0, 1000) };
  }

  if (!response.ok) {
    console.error(
      'ERRO PAGBANK:',
      response.status,
      JSON.stringify(data, null, 2)
    );

    throw new Error(`PagBank retornou erro HTTP ${response.status}.`);
  }

  return data;
}


// Criar doação única e solicitar Pix ao PagBank.
router.post('/public/donations', donationLimiter, async (req, res, next) => {
  let donor;
  let donation;

  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const taxId = String(req.body?.tax_id || '').replace(/\D/g, '');
    const amountCents = Number(req.body?.amount_cents);

    if (name.length < 3 || name.length > 150) {
      return res.status(400).json({ error: 'Informe seu nome completo.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
      return res.status(400).json({ error: 'Informe um e-mail válido.' });
    }

    if (!/^\d{11}$/.test(taxId)) {
  return res.status(400).json({ error: 'Informe um CPF válido.' });
}

    if (!Number.isSafeInteger(amountCents) || amountCents < 500 || amountCents > 10000000) {
      return res.status(400).json({ error: 'O valor deve ser entre R$ 5,00 e R$ 100.000,00.' });
    }

    const publicToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    donor = await Donor.create({ name, email });

    donation = await Donation.create({
      donor_id: donor.id,
      amount_cents: amountCents,
      status: 'pendente',
      mode: 'demo',
      provider: 'pagbank',
      public_token: publicToken,
      expires_at: expiresAt
    });

    const order = await pagbankRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({
        reference_id: `doacao-${donation.id}-${publicToken.slice(0, 12)}`,
        customer: { name, email, tax_id: taxId },
        items: [{
          reference_id: String(donation.id),
          name: 'Doação Solidários do Amor',
          quantity: 1,
          unit_amount: amountCents
        }],
        charges: [{
          reference_id: String(donation.id),
          description: 'Doação única - Solidários do Amor',
          amount: { value: amountCents, currency: 'BRL' },
          payment_method: {
            type: 'PIX',
            pix: { expiration_date: expiresAt.toISOString() }
          }
        }],
        ...(process.env.PAGBANK_WEBHOOK_URL
          ? { notification_urls: [process.env.PAGBANK_WEBHOOK_URL] }
          : {})
      })
    });

    const charge = order.charges?.[0];

    if (!charge?.id || !charge?.qr_code?.text) {
      throw new Error('PagBank não retornou os dados do Pix.');
    }

    await donation.update({
      provider_charge_id: charge.id
    });

    const pngLink = charge.links?.find(link => link.rel === 'QRCODE.PNG');

    let qrCodeImage = null;

    if (pngLink?.href) {
      const imageResponse = await fetch(pngLink.href, {
        headers: { Authorization: `Bearer ${getConfig().token}` }
      });

      if (imageResponse.ok) {
        const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
        qrCodeImage = `data:image/png;base64,${imageBuffer.toString('base64')}`;
      }
    }

    return res.status(201).json({
      message: 'Pix criado. Aguardando pagamento.',
      donation_token: publicToken,
      amount_cents: amountCents,
      pix_copy_paste: charge.qr_code.text,
      qr_code_image: qrCodeImage,
      expires_at: expiresAt,
      status: 'pendente'
    });
  } catch (error) {
    if (donation) await donation.destroy().catch(() => {});
    if (donor) await donor.destroy().catch(() => {});
    next(error);
  }
});

export default router;
