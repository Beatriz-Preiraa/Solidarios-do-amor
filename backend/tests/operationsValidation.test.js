import test from 'node:test';
import assert from 'node:assert/strict';
import { financeData, toCents, volunteerData, campaignData } from '../src/utils/operationsValidation.js';

test('valor financeiro exige centavos inteiros e positivos',()=>{
  assert.equal(toCents(1500),1500);
  assert.throws(()=>toCents(15.5));
  assert.throws(()=>toCents(-1));
  assert.throws(()=>toCents('1500'));
});
test('lançamento financeiro aceita entrada de bazar com data e descrição',()=>{
  const x=financeData({nature:'entrada',source:'bazar',amount_cents:5000,description:'Teste contábil fictício',occurred_on:'2026-10-29'});
  assert.equal(x.amount_cents,5000);
  assert.equal(x.source,'bazar');
});
test('lançamento financeiro rejeita data, fonte e valor inválidos',()=>{
  const good={nature:'entrada',source:'bazar',amount_cents:5000,description:'Teste',occurred_on:'2026-10-29'};
  assert.throws(()=>financeData({...good,source:'pix'}));
  assert.throws(()=>financeData({...good,amount_cents:0}));
  assert.throws(()=>financeData({...good,occurred_on:'2026/10/29'}));
});
test('voluntário é validado, e-mail é normalizado e status é restrito',()=>{
  assert.equal(volunteerData({name:' Pessoa Exemplo ',email:'EXEMPLO@example.com'}).email,'exemplo@example.com');
  assert.throws(()=>volunteerData({name:'Teste',email:'inválido'}));
  assert.throws(()=>volunteerData({name:'Teste',email:'teste@example.com',status:'pago'}));
});
test('campanha inicia rascunho e não aceita slug inseguro',()=>{
  assert.equal(campaignData({title:'Campanha Teste',slug:'campanha-teste',goal_cents:0}).status,'rascunho');
  assert.throws(()=>campaignData({title:'Campanha',slug:'../other',goal_cents:1000}));
});
