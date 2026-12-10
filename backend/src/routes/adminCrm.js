import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { requireAuth, requireRole, requireCsrf } from '../middlewares/auth.js';
import { strongPassword } from '../utils/authHelpers.js';
import { Donor, Donation, DonationSubscription, Volunteer, Campaign, ConsentRecord,
  Project, ImpactIndicator, ContactMessage, User, Role, Testimonial, SiteSetting } from '../models.js';
import { cleaned, donorData, projectData, pageNumber, validId, testimonialData, validEmail } from '../utils/crmValidation.js';

const router = Router();
const roles = (...names) => [requireAuth, requireRole(...names)];
const write = (...names) => [...roles(...names), requireCsrf];
const admin = ['admin'];
const management = ['admin', 'gestor'];
const editorial = ['admin', 'editor'];
const noCache = (req, res, next) => { res.set('Cache-Control', 'private, no-store'); next(); };
router.use('/admin', noCache);
const safe = task => async (req, res, next) => { try { await task(req, res); } catch (error) {
  if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ error: 'Já existe um registro com esse identificador.' });
  if (error.name === 'SequelizeForeignKeyConstraintError') return res.status(409).json({ error: 'Registro vinculado a outro cadastro.' });
  if (error instanceof Error && (/inválid|vazio|obrigatóri|Informe|limite|autorização|tamanho|senha|Campo|Preencha|Slug|Publicação/.test(error.message))) {
    return res.status(400).json({ error: error.message });
  }
  next(error);
} };
const findOr404 = async (Model, req, res) => { const id = validId(req.params.id); const row = id && await Model.findByPk(id); if (!row) res.status(404).json({ error: 'Registro não encontrado.' }); return row; };
const pagination = req => ({ page: pageNumber(req.query.page), limit: 10 });
const grid = (rows, count, page, limit) => ({ items: rows, total: count, page, pages: Math.max(1,Math.ceil(count/limit)) });

// Somente transações reais confirmadas entram no dashboard. Nenhum dado demo aparece nos totais.
router.get('/admin/dashboard', ...roles('admin','gestor'), safe(async (req,res) => {
  const confirmed = { mode: 'real', status: 'confirmado' };
  const [donations, amount, donors, volunteers, campaigns, last] = await Promise.all([
    Donation.count({ where: confirmed }), Donation.sum('amount_cents', { where: confirmed }),
    Donor.count({ where: { anonymized_at: null } }), Volunteer.count(),
    Campaign.count({ where: { status: 'ativa' } }),
    Donation.findAll({ where: confirmed, attributes: ['id','amount_cents','paid_at'], order: [['paid_at','DESC']],limit:5 })
  ]);
  res.json({ donations, amountCents: Number(amount||0), donors, volunteers, campaigns, recent: last });
}));

async function latestConsent(ids) {
  if (!ids.length) return new Map();
  const records = await ConsentRecord.findAll({ where: { donor_id: { [Op.in]: ids }, purpose: 'contato_doador' }, order: [['id','DESC']] });
  const map = new Map();
  for (const record of records) if (!map.has(record.donor_id)) map.set(record.donor_id, !record.revoked_at);
  return map;
}
async function saveConsent(donorId, value, transaction) {
  const now = new Date();
  await ConsentRecord.create({ donor_id: donorId, purpose: 'contato_doador', text_version: 'crm-1',
    consent_text: 'Preferência de contato registrada no CRM pela equipe; conferir documentação de autorização.',
    granted_at: now, revoked_at: value ? null : now, created_at: now }, { transaction });
}
router.get('/admin/donors', ...roles(...management), safe(async (req,res) => {
  const { page,limit } = pagination(req);
  const query = String(req.query.q||'').trim().slice(0,100);
  const show = req.query.status === 'anonimizado' ? { [Op.ne]: null } : null;
  const where = { anonymized_at: show };
  if (query) where[Op.or] = [{ name: { [Op.like]: `%${query}%` } }, { email: { [Op.like]: `%${query}%` } }];
  const { rows,count } = await Donor.findAndCountAll({ where, order: [['id','DESC']], limit, offset:(page-1)*limit });
  const consents = await latestConsent(rows.map(d=>d.id));
  res.json(grid(rows.map(d=>({ ...d.toJSON(), consent: consents.get(d.id) ?? false })), count, page, limit));
}));
router.get('/admin/donors/:id/history', ...roles(...management), safe(async (req,res) => {
  const row = await findOr404(Donor,req,res); if (!row) return;
  const donations = await Donation.findAll({ where: { donor_id:row.id }, attributes:['id','amount_cents','status','mode','paid_at'], order:[['id','DESC']], limit:100 });
  res.json({ donations });
}));
// A equipe não cadastra doadores manualmente. Cadastro será vinculado ao fluxo de pagamento homologado.
router.post('/admin/donors', ...write(...management), (_req,res) => res.status(405).json({error:'Cadastro manual desativado. O registro será criado automaticamente na doação.'}));
router.put('/admin/donors/:id', ...write(...management), safe(async (req,res) => {
  const donor = await findOr404(Donor, req, res); if (!donor) return;
  if (donor.anonymized_at) return res.status(409).json({ error: 'Cadastro anonimizado não pode ser editado.' });
  const { consent,...data } = donorData(req.body);
  const consents = await latestConsent([donor.id]);
  if (consent && consents.get(donor.id) !== true) {
    return res.status(403).json({ error:'Somente o titular pode conceder consentimento para contato.' });
  }
  await sequelize.transaction(async transaction => {
    await donor.update(data,{transaction});
    if (consents.get(donor.id) === true && consent === false) await saveConsent(donor.id,false,transaction);
  });
  res.json({ donor: { ...donor.toJSON(),consent } });
}));
// Anonimizar desvincula doações sem apagá-las; valores confirmados permanecem auditáveis.
router.post('/admin/donors/:id/anonymize', ...write(...management), safe(async (req,res) => {
  const donor = await findOr404(Donor,req,res); if (!donor) return;
  if (donor.anonymized_at) return res.json({ message:'Registro já anonimizado.' });
  await sequelize.transaction(async transaction => {
    await Donation.update({ donor_id:null },{where:{donor_id:donor.id},transaction});
    await donor.update({ name:null,email:null,phone:null,notes:null,anonymized_at:new Date() },{transaction});
    await saveConsent(donor.id,false,transaction);
  });
  res.json({ message:'Dados pessoais anonimizados. Histórico financeiro preservado.' });
}));
// Exclusão física só quando não há histórico financeiro nem assinaturas vinculadas.
router.delete('/admin/donors/:id', ...write(...management), safe(async (req,res) => {
  const donor = await findOr404(Donor,req,res); if (!donor) return;
  const [payments, subscriptions] = await Promise.all([
    Donation.count({where:{donor_id:donor.id}}),DonationSubscription.count({where:{donor_id:donor.id}})
  ]);
  if (payments || subscriptions) return res.status(409).json({error:'Há registros financeiros vinculados. Use anonimizar.'});
  await sequelize.transaction(async transaction => {
    await ConsentRecord.destroy({where:{donor_id:donor.id},transaction});
    await donor.destroy({transaction});
  });
  res.json({ message:'Cadastro removido.' });
}));

router.get('/admin/projects', ...roles(...editorial), safe(async (req,res) => {
  const {page,limit}=pagination(req); const {rows,count}=await Project.findAndCountAll({order:[['id','DESC']],limit,offset:(page-1)*limit});
  res.json(grid(rows,count,page,limit));
}));
router.post('/admin/projects', ...write(...editorial), safe(async (req,res) => {
  const project=await Project.create(projectData(req.body)); res.status(201).json({project});
}));
router.put('/admin/projects/:id', ...write(...editorial), safe(async (req,res) => {
  const project=await findOr404(Project,req,res); if (!project) return;
  await project.update(projectData(req.body)); res.json({project});
}));
router.delete('/admin/projects/:id', ...write('admin'), safe(async (req,res) => {
  const project=await findOr404(Project,req,res); if (!project) return;
  await project.destroy(); res.json({message:'Projeto excluído.'});
}));

router.get('/admin/indicators', ...roles('admin','gestor','editor'),safe(async (req,res)=>{
  const indicators=await ImpactIndicator.findAll({order:[['id','ASC']],limit:20}); res.json({ indicators });
}));
router.post('/admin/indicators', ...write('admin','gestor'),safe(async(req,res)=>{
  const name=cleaned(req.body?.name,190,true),unit=cleaned(req.body?.unit,60),period=cleaned(req.body?.period,80);
  const raw=req.body?.value;
  const value=raw===undefined||raw===null||raw===''?null:Number(raw);
  if(value!==null&&(!Number.isFinite(value)||value<0||value>1e9))return res.status(400).json({error:'Valor inválido.'});
  if(await ImpactIndicator.count()>=5)return res.status(409).json({error:'O painel permite no máximo cinco indicadores.'});
  const indicator=await ImpactIndicator.create({name,unit,period,value,verified_at:req.body?.verified===true&&value!==null?new Date():null});
  res.status(201).json({indicator});
}));
router.put('/admin/indicators/:id', ...write('admin','gestor'),safe(async(req,res)=>{
  const indicator=await findOr404(ImpactIndicator,req,res);if(!indicator)return;
  const name=cleaned(req.body?.name,190,true), unit=cleaned(req.body?.unit,60), period=cleaned(req.body?.period,80);
  const raw=req.body?.value; const value=raw===null||raw===''?null:Number(raw);
  if (value!==null && (!Number.isFinite(value)||value<0||value>1e9)) return res.status(400).json({error:'Valor inválido.'});
  // Somente gestor/admin com dados verificados pode marcar como verificado.
  const verified_at=req.body?.verified===true && value!==null ? new Date():null;
  await indicator.update({name,unit,period,value,verified_at});res.json({indicator});
}));

router.get('/admin/testimonials',...roles(...editorial),safe(async(req,res)=>{
  const items=await Testimonial.findAll({order:[['id','DESC']],limit:100});res.json({items});
}));
router.post('/admin/testimonials',...write(...editorial),safe(async(req,res)=>{
  const data=testimonialData(req.body);
  const item=await sequelize.transaction(async transaction=>{
    const testimonial=await Testimonial.create(data,{transaction});
    if(data.authorized && data.is_public) await ConsentRecord.create({testimonial_id:testimonial.id,
      purpose:'publicacao_depoimento',text_version:'autorizacao-interna-1',
      consent_text:`Documento arquivado: ${data.authorization_reference}`,
      granted_at:new Date(),created_at:new Date()},{transaction});
    return testimonial;
  });
  res.status(201).json({item});
}));
router.put('/admin/testimonials/:id',...write(...editorial),safe(async(req,res)=>{
  const item=await findOr404(Testimonial,req,res);if(!item)return;
  const data=testimonialData(req.body);
  await sequelize.transaction(async transaction=>{
    await item.update(data,{transaction});
    if(data.authorized && data.is_public){
      await ConsentRecord.create({testimonial_id:item.id,purpose:'publicacao_depoimento',
        text_version:'autorizacao-interna-1',consent_text:`Documento arquivado: ${data.authorization_reference}`,
        granted_at:new Date(),created_at:new Date()},{transaction});
    }
  });
  res.json({item});
}));
router.delete('/admin/testimonials/:id',...write('admin'),safe(async(req,res)=>{
  const item=await findOr404(Testimonial,req,res);if(!item)return;
  await sequelize.transaction(async transaction=>{
    await ConsentRecord.destroy({where:{testimonial_id:item.id},transaction});
    await item.destroy({transaction});
  });
  res.json({message:'Depoimento removido.'});
}));

// Dados públicos institucionais passam por uma chave explícita de homologação.
router.get('/public/institutional', safe(async (req,res)=>{
  if (process.env.PUBLIC_INSTITUTIONAL_CONTENT !== 'true') return res.json({ settings: {} });
  const allowed=['mission','vision','values','history','contact_email','contact_phone','organization_name'];
  const rows=await SiteSetting.findAll({where:{setting_key:{[Op.in]:allowed}},attributes:['setting_key','setting_value']});
  res.json({settings:Object.fromEntries(rows.map(r=>[r.setting_key,r.setting_value||'']))});
}));
router.get('/public/testimonials', safe(async(req,res)=>{
  if(process.env.PUBLIC_APPROVED_TESTIMONIALS !== 'true')return res.json({items:[]});
  const items=await Testimonial.findAll({where:{authorized:true,is_public:true,authorized_at:{[Op.ne]:null}},
    attributes:['id','author_name','quote'],order:[['id','DESC']],limit:10});
  // A autorização documental também deve existir no histórico de consentimentos.
  const ids=items.map(row=>row.id);
  const records=ids.length ? await ConsentRecord.findAll({where:{testimonial_id:{[Op.in]:ids},purpose:'publicacao_depoimento',revoked_at:null}}) : [];
  const authorizedIds=new Set(records.map(r=>r.testimonial_id));
  res.json({items:items.filter(item=>authorizedIds.has(item.id))});
}));

const settingKeys=['mission','vision','values','history','contact_email','contact_phone','organization_name'];
router.get('/admin/settings',...roles(...editorial),safe(async(req,res)=>{
  const rows=await SiteSetting.findAll({where:{setting_key:{[Op.in]:settingKeys}}});
  res.json({settings:Object.fromEntries(rows.map(r=>[r.setting_key,r.setting_value||'']))});
}));
router.put('/admin/settings',...write(...editorial),safe(async(req,res)=>{
  const input=req.body?.settings;
  if(!input||typeof input!=='object'||Array.isArray(input))return res.status(400).json({error:'Configurações inválidas.'});
  if(Object.keys(input).some(k=>!settingKeys.includes(k)))return res.status(400).json({error:'Campo não autorizado.'});
  await sequelize.transaction(async transaction => {
    for(const [key,value] of Object.entries(input)){
      const text=cleaned(value,4000);
      const record=await SiteSetting.findOne({where:{setting_key:key},transaction});
      if(record)await record.update({setting_value:text,updated_by:req.user.id,updated_at:new Date()},{transaction});
      else await SiteSetting.create({setting_key:key,setting_value:text,updated_by:req.user.id,updated_at:new Date()},{transaction});
    }
  });res.json({message:'Informações institucionais salvas.'});
}));

router.post('/admin/contact-messages/:id/anonymize',...write(...management),safe(async(req,res)=>{
  if(req.body?.confirmed!==true)return res.status(400).json({error:'Confirme a anonimização.'});
  const message=await findOr404(ContactMessage,req,res);if(!message)return;
  await sequelize.transaction(async transaction=>{
    await message.update({name:'Contato anonimizado',email:`contato-${message.id}@example.invalid`,
      subject:'Informação anonimizada',message:'Conteúdo removido por solicitação do titular.'}, {transaction});
    await ConsentRecord.update({revoked_at:new Date()},
      {where:{contact_message_id:message.id,revoked_at:null},transaction});
  });
  res.json({message:'Mensagem anonimizada.'});
}));
router.patch('/admin/contact-messages/:id',...write(...management),safe(async(req,res)=>{
  const message=await findOr404(ContactMessage,req,res);if(!message)return;
  const status=req.body?.status;
  if(!['novo','lido','respondido'].includes(status))return res.status(400).json({error:'Status inválido.'});
  await message.update({status});res.json({message:'Situação atualizada.'});
}));

// Usuários: conta própria não pode ser desativada nem perder perfil de admin por acidente.
router.get('/admin/users', ...roles(...admin),safe(async(req,res)=>{
  const users=await User.findAll({attributes:['id','name','email','active','must_change_password','role_id'],include:{model:Role,attributes:['name']},order:[['id','ASC']],limit:100});
  res.json({users});
}));
router.post('/admin/users',...write(...admin),safe(async(req,res)=>{
  const name=cleaned(req.body?.name,100,true), email=cleaned(req.body?.email,190,true).toLowerCase();
  if(!validEmail(email))return res.status(400).json({error:'E-mail inválido.'});
  if(!strongPassword(req.body?.password))return res.status(400).json({error:'Senha precisa ter 12 caracteres, maiúscula, minúscula, número e símbolo.'});
  if(!['admin','gestor','editor','financeiro','estoque','voluntariado'].includes(req.body?.role))return res.status(400).json({error:'Perfil inválido.'});
  const role=await Role.findOne({where:{name:req.body.role}});
  const user=await User.create({name,email,role_id:role.id,password_hash:await bcrypt.hash(req.body.password,12),active:true,must_change_password:true});
  res.status(201).json({user:{id:user.id,name,email,role:req.body.role}});
}));
router.patch('/admin/users/:id',...write(...admin),safe(async(req,res)=>{
  const user=await findOr404(User,req,res);if(!user)return;
  const changes={};
  if(req.body?.role!==undefined){
    if(!['admin','gestor','editor','financeiro','estoque','voluntariado'].includes(req.body.role))return res.status(400).json({error:'Perfil inválido.'});
    const role=await Role.findOne({where:{name:req.body.role}}); changes.role_id=role.id;
  }
  if(req.body?.active!==undefined){
    if(typeof req.body.active!=='boolean')return res.status(400).json({error:'Ativo deve ser booleano.'});
    changes.active=req.body.active;
  }
  if(user.id===req.user.id && (changes.active===false || (changes.role_id && changes.role_id!==req.user.role_id)))
    return res.status(409).json({error:'Você não pode desativar ou rebaixar sua própria conta.'});
  if(!Object.keys(changes).length)return res.status(400).json({error:'Nenhuma alteração informada.'});
  changes.token_version=user.token_version+1;
  await user.update(changes);res.json({message:'Usuário atualizado. Sessões anteriores revogadas.'});
}));
export default router;
