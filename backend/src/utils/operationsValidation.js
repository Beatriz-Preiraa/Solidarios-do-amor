// Funções puras para validar entradas financeiras e cadastros internos.
import { cleaned, validEmail } from './crmValidation.js';
import { project } from './integratedCrmValidation.js';
export const toCents = value => {
  // A API recebe centavos inteiros; nunca aceita FLOAT para valores monetários.
  if (!Number.isSafeInteger(value) || value <= 0 || value > 100000000) throw new Error('Valor em centavos inválido.');
  return value;
};
export function financeData(body) {
  if (!['entrada','saida'].includes(body?.nature)) throw new Error('Natureza inválida.');
  if (!['bazar','rifa','despesa','doacao_externa','outro'].includes(body?.source)) throw new Error('Origem inválida.');
  const occurred_on = cleaned(body?.occurred_on,10,true);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(occurred_on) || Number.isNaN(Date.parse(occurred_on))) throw new Error('Data inválida.');
  return { nature:body.nature, source:body.source, amount_cents:toCents(body.amount_cents),
    description:cleaned(body.description,250,true), occurred_on,
    evidence_reference:cleaned(body.evidence_reference,190)||null,
    project_name:project(body?.project_name),campaign_name:cleaned(body?.campaign_name||'',150)||null,
    category:cleaned(body?.category||'',70)||null,
    contact_id:body?.contact_id===undefined||body.contact_id===''?null:(Number.isSafeInteger(Number(body.contact_id))&&Number(body.contact_id)>0?Number(body.contact_id):(()=>{throw new Error('Contato inválido.');})()),
    payment_method:cleaned(body?.payment_method||'',35)||null,
    restricted_use:cleaned(body?.restricted_use||'',190)||null,
    receipt_reference:cleaned(body?.receipt_reference||'',190)||null,
    supplier_name:cleaned(body?.supplier_name||'',150)||null };
}
export function volunteerData(body) {
  const name=cleaned(body?.name,150,true), email=cleaned(body?.email,190,true).toLowerCase();
  if(!validEmail(email)) throw new Error('E-mail inválido.');
  const status = body?.status || 'pendente';
  if (!['pendente','ativo','inativo'].includes(status)) throw new Error('Situação inválida.');
  return {name,email,phone:cleaned(body?.phone,30)||null,availability:cleaned(body?.availability,250)||null,status};
}
export function campaignData(body) {
  const title=cleaned(body?.title,190,true);
  const slug=cleaned(body?.slug,190,true);
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Slug inválido.');
  const status=body?.status || 'rascunho';
  if(!['rascunho','ativa','encerrada'].includes(status)) throw new Error('Situação inválida.');
  return {title,slug,description:cleaned(body?.description,4000)||null,status,goal_cents:body?.goal_cents===0?0:toCents(body?.goal_cents)};
}
