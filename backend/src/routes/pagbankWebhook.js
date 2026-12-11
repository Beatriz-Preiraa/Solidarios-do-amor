
import { Router } from 'express';
import express from 'express';
import { createPublicKey, verify } from 'node:crypto';
import { Donation } from '../models.js';

const router = Router();

let cachedPublicKey = null;
let keyExpiresAt = 0;

async function getPagBankPublicKey() {
  if (cachedPublicKey && Date.now() < keyExpiresAt) {
    return cachedPublicKey;
  }

  const token = process.env.PAGBANK_ACCESS_TOKEN;
  const baseUrl = (
    process.env.PAGBANK_API_BASE_URL ||
    'https://sandbox.api.pagseguro.com'
  ).replace(/\/$/, '');

  if (!token) {
    throw new Error('Token PagBank não configurado.');
  }

  const response = await fetch(
    `${baseUrl}/public-keys?type=webhook`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {
    throw new Error('Falha ao consultar chave pública PagBank.');
  }

  const data = await response.json();

  if (!data.public_key) {
    throw new Error('Chave pública não retornada pelo PagBank.');
  }

  cachedPublicKey = createPublicKey({
    key: Buffer.from(data.public_key, 'base64'),
    format: 'der',
    type: 'spki'
  });

  keyExpiresAt = Date.now() + 60 * 60 * 1000;

  return cachedPublicKey;
}

function validateSignature(rawBody, signatureHeader, publicKey) {
  if (!signatureHeader) return false;

  const signatures = Array.isArray(signatureHeader)
    ? signatureHeader
    : signatureHeader.split(',');

  return signatures.some(signature => {
    try {
      const value = signature.trim();

      if (!value) return false;

      return verify(
        'sha256',
        rawBody,
        publicKey,
        Buffer.from(value, 'base64')
      );
    } catch {
      return false;
    }
  });
}

router.post(
  '/public/payments/pagbank/webhook',
  express.raw({
    type: 'application/json',
    limit: '100kb'
  }),
  async (req, res, next) => {
    try {
      if (!Buffer.isBuffer(req.body)) {
        return res.status(400).json({
          error: 'Corpo da notificação inválido.'
        });
      }

      const publicKey = await getPagBankPublicKey();

      const valid = validateSignature(
        req.body,
        req.headers['x-payload-signature'],
        publicKey
      );

      if (!valid) {
        return res.status(401).json({
          error: 'Assinatura inválida.'
        });
      }

      const event = JSON.parse(req.body.toString('utf8'));

      const charges = Array.isArray(event.charges)
        ? event.charges
        : [];

      for (const charge of charges) {
        if (
          charge.status !== 'PAID' ||
          !charge.id ||
          charge.payment_method?.type !== 'PIX'
        ) {
          continue;
        }

        const amountCents = Number(charge.amount?.value);

        if (
          !Number.isSafeInteger(amountCents) ||
          charge.amount?.currency !== 'BRL'
        ) {
          continue;
        }

        const donation = await Donation.findOne({
          where: {
            provider: 'pagbank',
            provider_charge_id: charge.id
          }
        });

        if (!donation) {
          continue;
        }

        if (Number(donation.amount_cents) !== amountCents) {
          console.error(
            'Valor divergente na notificação PagBank.',
            charge.id
          );
          continue;
        }

        // Atualização condicional para evitar confirmar
        // novamente uma doação já processada.
        const [updated] = await Donation.update(
          {
            status: 'confirmado',
            paid_at: charge.paid_at
              ? new Date(charge.paid_at)
              : new Date()
          },
          {
            where: {
              id: donation.id,
              status: 'pendente'
            }
          }
        );

        if (updated > 0) {
          console.log(
            `Doação ${donation.id} confirmada pelo PagBank.`
          );
        }
      }

      return res.sendStatus(204);

    } catch (error) {
      next(error);
    }
  }
);

export default router;
