
import test from 'node:test';
import assert from 'node:assert/strict';

import { validatePhotoFields } from '../src/utils/photoUtils.js';
import { contactEnabled } from '../src/utils/contactValidation.js';

const base = {
  project: 'equipe',
  title: 'Registro',
  alt: 'Foto de demonstração',
  approved: false
};

test('foto pode ser publicada após confirmação do responsável, sem documento anexado', () => {
  const draft = validatePhotoFields(base);

  assert.equal(draft.approved, false);
  assert.equal(draft.authorization_reference, null);

  const published = validatePhotoFields({
    ...base,
    approved: true
  });

  assert.equal(published.approved, true);
  assert.equal(published.authorization_reference, null);
});

test('formulário público só liga com política formal configurada', () => {
  assert.equal(contactEnabled({
    CONTACT_FORM_ENABLED: 'true'
  }), false);

  assert.equal(contactEnabled({
    CONTACT_FORM_ENABLED: 'true',
    PRIVACY_POLICY_APPROVED: 'true',
    PRIVACY_POLICY_VERSION: 'v1',
    PRIVACY_CONTROLLER: 'ONG',
    PRIVACY_CONTACT: 'contato@example.invalid'
  }), true);
});
