import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContact, contactEnabled } from '../src/utils/contactValidation.js';
const good = { name: 'Joana Silva', email: 'JOANA@example.com', subject: 'Quero ajudar', message: 'Gostaria de conversar sobre voluntariado.', privacyAcknowledged: true, website: '' };
test('contato aceita dados válidos e normaliza e-mail', () => {
  const result = validateContact(good);
  assert.equal(result.email, 'joana@example.com');
  assert.equal('privacyAcknowledged' in result, false);
});
test('contato recusa e-mail inválido, texto curto e privacidade não confirmada', () => {
  for (const changes of [{ email: 'errado' }, { message: 'curta' }, { privacyAcknowledged: false }]) {
    assert.throws(() => validateContact({ ...good, ...changes }));
  }
});
test('contato bloqueia spam e entradas grandes', () => {
  assert.throws(() => validateContact({ ...good, website: 'https://spam.test' }));
  assert.throws(() => validateContact({ ...good, message: 'x'.repeat(3001) }));
});
test('contato fica desligado até autorização explícita', () => {
  assert.equal(contactEnabled({}), false);
  assert.equal(contactEnabled({ CONTACT_FORM_ENABLED: 'true' }), false);
  assert.equal(contactEnabled({ CONTACT_FORM_ENABLED: 'true', PRIVACY_POLICY_APPROVED:'true',
    PRIVACY_POLICY_VERSION:'versao-aprovada', PRIVACY_CONTROLLER:'ONG teste',
    PRIVACY_CONTACT:'privacidade@example.invalid' }), true);
  assert.equal(contactEnabled({ CONTACT_FORM_ENABLED: 'TRUE' }), false);
});
