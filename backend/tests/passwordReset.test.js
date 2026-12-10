import test from 'node:test';
import assert from 'node:assert/strict';
import {
  issueResetToken, hashResetToken, isResetToken, validResetPassword,
  isResetValid, sameHash
} from '../src/utils/passwordReset.js';
import { sendPasswordReset } from '../src/services/mail.js';

test('token de recuperação usa aleatoriedade, formato e hash SHA-256', () => {
  const a = issueResetToken(), b = issueResetToken();
  assert.notEqual(a, b);
  assert.equal(isResetToken(a), true);
  assert.equal(isResetToken('codigo-curto'), false);
  assert.equal(hashResetToken(a).length, 64);
  assert.notEqual(hashResetToken(a), a);
  assert.equal(sameHash(hashResetToken(a), hashResetToken(a)), true);
  assert.equal(sameHash(hashResetToken(a), hashResetToken(b)), false);
});

test('links expirados ou usados são recusados e senha exige complexidade', () => {
  assert.equal(isResetValid({ used_at: null, expires_at: new Date(Date.now() + 60_000) }), true);
  assert.equal(isResetValid({ used_at: new Date(), expires_at: new Date(Date.now() + 60_000) }), false);
  assert.equal(isResetValid({ used_at: null, expires_at: new Date(Date.now() - 60_000) }), false);
  assert.equal(validResetPassword('MuitoForte#2026'), true);
  assert.equal(validResetPassword('senha-fraca'), false);
});

test('e-mail de recuperação é enviado apenas a serviço configurado e por HTTPS', async () => {
  await assert.rejects(sendPasswordReset('teste@exemplo.com', issueResetToken(), null), /email_not_configured/);
  let requestParams;
  const token = issueResetToken();
  await sendPasswordReset('teste@exemplo.com', token,
    { key: 'chave-teste', from: 'Site <suporte@exemplo.com>', site: 'https://ong.exemplo.com' },
    async (...args) => { requestParams = args; return { ok: true }; });
  assert.equal(requestParams[0], 'https://api.resend.com/emails');
  assert.match(JSON.parse(requestParams[1].body).text, /https:\/\/ong\.exemplo\.com\/admin\/redefinir-senha\?token=/);
  assert.equal(JSON.parse(requestParams[1].body).to[0], 'teste@exemplo.com');
});
