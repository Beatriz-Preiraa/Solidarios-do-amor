import { cleaned, validEmail, validId } from './crmValidation.js';

export const allowedProjects = [
  'Lanche Solidário','Cesta Básica Solidária','Lar de Idosos Vale do Sol',
  'Gestação Solidária','Natal Solidário','Outros'
];
const oneOf = (val, allowed, label) => {
  if (!allowed.includes(val)) throw new Error(`${label} inválido.`);
  return val;
};
const date = (value, required=false) => {
  const s=cleaned(value||'',10,required);
  if(s && (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(`${s}T12:00:00Z`)))) throw new Error('Data inválida.');
  return s || null;
};
const unsigned = (v,max,label) => {
  const n=Number(v);
  if (!Number.isSafeInteger(n)||n<0||n>max)throw new Error(`${label} inválido.`);
  return n;
};
const cents = (value) => value==null||value===''?null:unsigned(value,100000000,'Valor em centavos');
const optId = v=>v==null||v===''?null:(validId(v)||(()=>{throw new Error('Identificador inválido.');})());
export const project = v => v ? oneOf(v,allowedProjects,'Projeto') : null;
export function contactData(body) {
  const kind=oneOf(body?.kind,['doador','parceiro','fornecedor','beneficiario'],'Tipo de cadastro');
  const name=cleaned(body?.name,150,true);
  const email=cleaned(body?.email||'',190).toLowerCase();
  if(email&&!validEmail(email))throw new Error('E-mail inválido.');
  const phone=cleaned(body?.phone||'',30);
  if(phone&&!/^[+\d() .-]{8,30}$/.test(phone))throw new Error('Telefone inválido.');
  const whatsapp_consent=body?.whatsapp_consent===true;
  const consent_reference=cleaned(body?.consent_reference||'',190);
  if(kind==='beneficiario'&&!consent_reference)throw new Error('Referência da base legal do atendimento é obrigatória.');
  if(whatsapp_consent&&!consent_reference)throw new Error('Autorização do WhatsApp exige referência documental.');
  return {kind,person_type:oneOf(body?.person_type||'pessoa',['pessoa','empresa'],'Tipo de pessoa'),name,email:email||null,
    phone:phone||null,whatsapp_consent,consent_reference:consent_reference||null,
    status:cleaned(body?.status||'novo',40,true),notes:cleaned(body?.notes||'',1000)||null};
}
export function caseData(body) {
  const kind=oneOf(body?.kind,['promessa','recorrencia','atendimento','parceria','rifa_evento','voluntariado'],'Tipo de atividade');
  const accepted={promessa:['novo','contatado','interessado','comprometido','recebido','cancelado'],
    recorrencia:['novo','ativa','pausada','cancelada'],atendimento:['novo','solicitacao','cadastro','analise','aprovado','agendado','entregue','acompanhamento','concluido'],
    parceria:['novo','apresentacao','negociacao','ativo','concluido','cancelado'],
    rifa_evento:['novo','planejamento','ativo','encerrado','cancelado'],
    voluntariado:['novo','inscricao','documentacao','disponibilidade','escala','presente','concluido','cancelado']};
  const status=oneOf(body?.status||'novo',accepted[kind],'Etapa');
  const h=body?.hours==null||body.hours===''?null:Number(body.hours);
  if(h!=null&&(!Number.isFinite(h)||h<0||h>8760))throw new Error('Horas inválidas.');
  return {kind,contact_id:optId(body?.contact_id),title:cleaned(body?.title,190,true),
    project_name:project(body?.project_name),campaign_name:cleaned(body?.campaign_name||'',150)||null,
    status,amount_cents:cents(body?.amount_cents),
    periodicity:cleaned(body?.periodicity||'',30)||null,buyer_name:cleaned(body?.buyer_name||'',150)||null,
    raffle_numbers:cleaned(body?.raffle_numbers||'',250)||null,counterpart:cleaned(body?.counterpart||'',500)||null,
    payment_method:cleaned(body?.payment_method||'',40)||null,event_date:date(body?.event_date),next_date:date(body?.next_date),
    hours:h,people_reached:unsigned(body?.people_reached??0,10000000,'Pessoas atendidas'),
    evidence_reference:cleaned(body?.evidence_reference||'',190)||null,notes:cleaned(body?.notes||'',1200)||null};
}
export function stockItemData(body) {
  const q=Number(body?.min_quantity??0);
  if(!Number.isFinite(q)||q<0||q>10000000)throw new Error('Estoque mínimo inválido.');
  return {name:cleaned(body?.name,160,true),category:oneOf(body?.category,['alimento','roupa_cobertor','enxoval','agua_racao','outro'],'Categoria'),
    unit:cleaned(body?.unit,30,true),min_quantity:q,storage_location:cleaned(body?.storage_location||'',190)||null};
}
export function movementData(body){
  const quantity=Number(body?.quantity);
  if (!Number.isFinite(quantity)||quantity<=0||quantity>10000000||Math.round(quantity*1000)!==quantity*1000)throw new Error('Quantidade inválida. Use até três casas decimais.');
  return {item_id:optId(body?.item_id),quantity,occurred_on:date(body?.occurred_on,true),contact_id:optId(body?.contact_id),
    project_name:project(body?.project_name),campaign_name:cleaned(body?.campaign_name||'',150)||null,
    lot:cleaned(body?.lot||'',90)||null,item_size:cleaned(body?.item_size||'',40)||null,
    conservation:cleaned(body?.conservation||'',40)||null,expires_on:date(body?.expires_on),
    evidence_reference:cleaned(body?.evidence_reference||'',190)||null,
    donation_origin:cleaned(body?.donation_origin||'',160)||null,restricted_use:cleaned(body?.restricted_use||'',190)||null};
}
export function deliveryData(body){
  return {project_name:project(body?.project_name) || (()=>{throw new Error('Projeto obrigatório.');})(),
    beneficiary_id:optId(body?.beneficiary_id),delivered_on:date(body?.delivered_on,true),
    location:cleaned(body?.location,190,true),responsible:cleaned(body?.responsible,150,true),
    people_reached:unsigned(body?.people_reached??0,10000000,'Pessoas atendidas'),
    evidence_reference:cleaned(body?.evidence_reference||'',190)||null,
    image_authorization_reference:cleaned(body?.image_authorization_reference||'',190)||null,
    notes:cleaned(body?.notes||'',1200)||null};
}
