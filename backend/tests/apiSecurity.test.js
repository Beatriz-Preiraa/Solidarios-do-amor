// Testes HTTP sem acesso real ao PostgreSQL/Supabase; cobrem as barreiras de entrada da API.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
process.env.DATABASE_URL ||= 'postgresql://usuario_teste:nao_real@127.0.0.1:5432/ong_testes';
process.env.JWT_SECRET ||= crypto.randomBytes(48).toString('hex');
process.env.CORS_ORIGIN ||= 'http://localhost:5173';
process.env.NODE_ENV = 'test';
process.env.CONTACT_FORM_ENABLED = 'false';
const { default: app } = await import('../src/app.js');
const { requireRole, requireCsrf } = await import('../src/middlewares/auth.js');
function middleware(action,req) {
  return new Promise(resolve=>{
    const res={status(n){this.statusCode=n;return this;},json(body){resolve({status:this.statusCode,body});}};
    action(req,res,()=>resolve({status:200}));
  });
}
test('RBAC rejeita editor em rota exclusiva de gestor',async()=>{
  const result=await middleware(requireRole('admin','gestor'),
    {user:{must_change_password:false,role:{name:'editor'}}});
  assert.equal(result.status,403);
});
test('CSRF rejeita ausência ou token diferente',async()=>{
  const req={get:()=>undefined,csrf:crypto.randomBytes(32).toString('hex')};
  assert.equal((await middleware(requireCsrf,req)).status,403);
  req.get=()=>crypto.randomBytes(32).toString('hex');
  assert.equal((await middleware(requireCsrf,req)).status,403);
  req.get=()=>req.csrf;
  assert.equal((await middleware(requireCsrf,req)).status,200);
});
test('API protege rotas pessoais, rejeita origem indevida e mantém health',async()=>{
  const server=app.listen(0,'127.0.0.1');
  try {
    await new Promise(resolve=>server.once('listening',resolve));
    const base=`http://127.0.0.1:${server.address().port}`;
    const health=await fetch(`${base}/api/v1/health`);
    assert.equal(health.status,200);
    for (const route of ['/api/v1/admin/donors','/api/v1/admin/contact-messages',
      '/api/v1/admin/finance','/api/v1/admin/photos']) {
      const response=await fetch(base+route);
      assert.equal(response.status,401,route);
    }
    const rejected=await fetch(`${base}/api/v1/public/contact`,{
      method:'POST',headers:{Origin:'https://evil.example','Content-Type':'application/json'},
      body:JSON.stringify({name:'Fake'})});
    assert.equal(rejected.status,403);
    const disabled=await fetch(`${base}/api/v1/public/contact`,{
      method:'POST',headers:{Origin:process.env.CORS_ORIGIN,'Content-Type':'application/json'},
      body:JSON.stringify({name:'Fake'})});
    assert.equal(disabled.status,503);
  } finally {await new Promise(resolve=>server.close(resolve));}
});
