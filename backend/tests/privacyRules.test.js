import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePhotoFields} from '../src/utils/photoUtils.js';
import {contactEnabled} from '../src/utils/contactValidation.js';
const base={project:'equipe',title:'Registro',alt:'Foto de demonstração',approved:false};
test('foto sem referência nunca pode ser aprovada',()=>{
  assert.equal(validatePhotoFields(base).approved,false);
  assert.throws(()=>validatePhotoFields({...base,approved:true}),/referência documental/);
  assert.equal(validatePhotoFields({...base,approved:true,authorization_reference:'Arquivo interno 42'}).approved,true);
});
test('formulário público só liga com política formal configurada',()=>{
  assert.equal(contactEnabled({CONTACT_FORM_ENABLED:'true'}),false);
  assert.equal(contactEnabled({CONTACT_FORM_ENABLED:'true',PRIVACY_POLICY_APPROVED:'true',
    PRIVACY_POLICY_VERSION:'v1',PRIVACY_CONTROLLER:'ONG',PRIVACY_CONTACT:'contato@example.invalid'}),true);
});
