import test from 'node:test';
import assert from 'node:assert/strict';
import { donorData, projectData, testimonialData, pageNumber, validId } from '../src/utils/crmValidation.js';

test('doador exige nome, consentimento explícito e e-mail válido', () => {
  assert.throws(()=>donorData({name:'Ana',email:'email-incorreto',consent:false}),/E-mail/);
  assert.throws(()=>donorData({name:'Ana'}),/consentimento/);
  assert.deepEqual(donorData({name:' Ana ',email:'ANA@EXAMPLE.COM',consent:false}).name,'Ana');
});
test('projeto cria slug simples e inicia como rascunho',()=>{
  const p=projectData({title:'Cesta Básica Solidária'});
  assert.equal(p.slug,'cesta-basica-solidaria');
  assert.equal(p.status,'rascunho');
});
test('slug inválido é recusado',()=>assert.throws(()=>projectData({title:'Projeto',slug:'../../segredo'}),/Slug/));
test('depoimentos públicos exigem autorização e referência',()=>{
  const t={author_name:'Pessoa',quote:'Texto autorizado',is_public:true};
  assert.throws(()=>testimonialData(t),/autorização/);
  assert.equal(testimonialData({...t,authorized:true,authorization_reference:'Protocolo de autorização documentado'}).is_public,true);
});
test('ids e paginação rejeitam valores inválidos',()=>{
  assert.equal(validId('-2'),null);assert.equal(validId('2'),2);
  assert.equal(pageNumber('inválido'),1); assert.equal(pageNumber('3'),3);
});
