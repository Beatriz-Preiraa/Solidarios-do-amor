import test from 'node:test';
import assert from 'node:assert/strict';
import { contactData,caseData,stockItemData,movementData,deliveryData } from '../src/utils/integratedCrmValidation.js';
const validContact={kind:'parceiro',name:'ONG Parceira',person_type:'empresa'};
test('cadastros recebem tipo, nome e preferência de WhatsApp com comprovação',()=>{
  assert.equal(contactData({...validContact,email:'EQUIPE@EXAMPLE.COM'}).email,'equipe@example.com');
  assert.throws(()=>contactData({...validContact,whatsapp_consent:true}),/Autorização/);
  assert.throws(()=>contactData({...validContact,kind:'beneficiario'}),/Referência/);
  assert.equal(contactData({...validContact,kind:'beneficiario',consent_reference:'base-legal-interna'}).kind,'beneficiario');
});
test('compromissos não viram receita e não aceitam estados arbitrários',()=>{
  const commitment=caseData({kind:'promessa',title:'Promessa de alimentos',status:'comprometido',amount_cents:2500});
  assert.equal(commitment.amount_cents,2500);
  assert.throws(()=>caseData({kind:'promessa',title:'Teste',status:'confirmado'}),/inválid/);
});
test('estoque exige unidade, categoria, quantidade e data válidas',()=>{
  assert.equal(stockItemData({name:'Arroz',category:'alimento',unit:'kg'}).name,'Arroz');
  assert.equal(movementData({item_id:1,quantity:2,occurred_on:'2026-10-30'}).quantity,2);
  assert.throws(()=>movementData({item_id:1,quantity:-2,occurred_on:'2026-10-30'}),/Quantidade/);
  assert.throws(()=>movementData({item_id:1,quantity:1,occurred_on:'ontem'}),/Data/);
});
test('entregas exigem projeto, local, data e responsável',()=>{
  const d=deliveryData({project_name:'Lanche Solidário',delivered_on:'2026-10-30',location:'Taboão da Serra',responsible:'Equipe',people_reached:20});
  assert.equal(d.people_reached,20);
  assert.throws(()=>deliveryData({...d,location:''}),/Campo|obrigatóri/);
});
