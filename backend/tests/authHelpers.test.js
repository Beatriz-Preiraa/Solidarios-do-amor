import test from 'node:test';
import assert from 'node:assert/strict';
import { validEmail, strongPassword } from '../src/utils/authHelpers.js';

test('recusa e-mails inválidos', () => {
  assert.equal(validEmail('email-invalido'), false);
  assert.equal(validEmail('teste@exemplo.com'), true);
});
test('requer senha forte', () => {
  assert.equal(strongPassword('123456'), false);
  assert.equal(strongPassword('SenhaForte123!'), true);
});
