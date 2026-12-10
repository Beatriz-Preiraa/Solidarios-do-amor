// Dados pessoais só entram em formulários com aviso público autorizado.
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
function text(value, max) {
  if (typeof value !== 'string') return '';
  const cleaned = value.trim();
  return cleaned.length <= max ? cleaned : '';
}
export function validateContact(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Dados inválidos.');
  if (input.website) throw new Error('Solicitação não aceita.'); // campo antispam invisível
  const name = text(input.name, 150);
  const email = text(input.email, 190).toLowerCase();
  const subject = text(input.subject, 190);
  const message = text(input.message, 3000);
  if (name.length < 2 || name.length > 150) throw new Error('Informe seu nome (2 a 150 caracteres).');
  if (!emailPattern.test(email) || email.length > 190) throw new Error('Informe um e-mail válido.');
  if (subject.length < 3) throw new Error('Informe um assunto (3 a 190 caracteres).');
  if (message.length < 15) throw new Error('A mensagem deve ter entre 15 e 3000 caracteres.');
  if (input.privacyAcknowledged !== true) throw new Error('É necessário ler e aceitar o aviso de privacidade.');
  return { name, email, subject, message };
}
export function contactEnabled(env = process.env) {
  return env.CONTACT_FORM_ENABLED === 'true'
    && env.PRIVACY_POLICY_APPROVED === 'true'
    && typeof env.PRIVACY_POLICY_VERSION === 'string'
    && env.PRIVACY_POLICY_VERSION.trim().length > 0
    && typeof env.PRIVACY_CONTROLLER === 'string'
    && env.PRIVACY_CONTROLLER.trim().length > 0
    && typeof env.PRIVACY_CONTACT === 'string'
    && env.PRIVACY_CONTACT.includes('@');
}


// Cadastro público de voluntariado: só abre após autorização institucional explícita.
export function volunteerSignupEnabled(env = process.env) {
  return env.VOLUNTEER_FORM_ENABLED === 'true'
    && env.PRIVACY_POLICY_APPROVED === 'true'
    && typeof env.PRIVACY_POLICY_VERSION === 'string'
    && env.PRIVACY_POLICY_VERSION.trim().length > 0
    && typeof env.PRIVACY_CONTROLLER === 'string'
    && env.PRIVACY_CONTROLLER.trim().length > 0
    && typeof env.PRIVACY_CONTACT === 'string'
    && env.PRIVACY_CONTACT.includes('@');
}

export function validateVolunteerSignup(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Dados inválidos.');
  if (input.website) throw new Error('Solicitação não aceita.');
  const name = text(input.name, 150);
  const email = text(input.email, 190).toLowerCase();
  const phone = text(input.phone || '', 30);
  const availability = text(input.availability || '', 250);
  if (name.length < 2) throw new Error('Informe seu nome (2 a 150 caracteres).');
  if (!emailPattern.test(email) || email.length > 190) throw new Error('Informe um e-mail válido.');
  if (phone && !/^[0-9()+. \-]{8,30}$/.test(phone)) throw new Error('Informe um telefone válido.');
  if (input.privacyAcknowledged !== true) throw new Error('É necessário ler e aceitar o aviso de privacidade.');
  return { name, email, phone: phone || null, availability: availability || null };
}
