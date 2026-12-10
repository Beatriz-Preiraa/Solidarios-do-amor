import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePhotoData, validatePhotoFields, validateRaffleSettings } from '../src/utils/photoUtils.js';

test('foto exige assinatura binária e bloqueia SVG e imagens grandes', () => {
  const png = Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), Buffer.alloc(15)]);
  const ok = parsePhotoData(`data:image/png;base64,${png.toString('base64')}`);
  assert.equal(ok.mime, 'image/png');
  assert.equal(ok.extension, 'png');
  assert.throws(() => parsePhotoData('data:image/svg+xml;base64,PHN2Zz4='));
  assert.throws(() => parsePhotoData('data:image/png;base64,PHN2Zz4='));
  assert.throws(() => parsePhotoData(`data:image/png;base64,${Buffer.alloc(1600000).toString('base64')}`));
});
test('campos de foto são validados e a publicação exige confirmação explícita', () => {
  const valid = { project:'cesta', title:'Foto de ação', alt:'Voluntários trabalhando', approved:false };
  assert.equal(validatePhotoFields(valid).project, 'cesta');
  assert.throws(() => validatePhotoFields({...valid, approved:'true'}));
  assert.throws(() => validatePhotoFields({...valid, project:'../../'}));
});
test('rifa começa sem ativação e só aceita link HTTPS e confirmação', () => {
  assert.deepEqual(validateRaffleSettings({ url:'',enabled:false,confirmed:false }), {url:null,enabled:false,confirmed:false});
  assert.throws(() => validateRaffleSettings({url:'javascript:alert(1)',enabled:true,confirmed:true}));
  assert.throws(() => validateRaffleSettings({url:'http://example.org',enabled:true,confirmed:true}));
  assert.throws(() => validateRaffleSettings({url:'https://example.org',enabled:true,confirmed:false}));
  assert.equal(validateRaffleSettings({url:'https://example.org',enabled:true,confirmed:true}).enabled,true);
});
