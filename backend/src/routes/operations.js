import { Router } from 'express';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { requireAuth, requireRole, requireCsrf } from '../middlewares/auth.js';
import { Campaign, FinanceEntry, Volunteer, ConsentRecord, CrmActivityLog } from '../models.js';
import { cleaned, pageNumber } from '../utils/crmValidation.js';
import { validId } from '../utils/crmValidation.js';
import { financeData, volunteerData, campaignData } from '../utils/operationsValidation.js';
const router = Router();
const financeLog=async(actor,id,event,transaction)=>CrmActivityLog.create({actor_id:actor,module:'financeiro',record_id:id,event,happened_at:new Date()},{transaction});
const guard = [requireAuth,requireRole('admin','gestor','financeiro')];
const edit = [...guard,requireCsrf];
const failures = fn => async (req,res,next) => {try {await fn(req,res);}catch(e){
  if(e.name==='SequelizeUniqueConstraintError')return res.status(409).json({error:'Identificador já cadastrado.'});
  if(/inválid|Campo|tamanho|obrigatóri/.test(e.message))return res.status(400).json({error:e.message});
  next(e);
}};
async function find(model,req,res){const id=validId(req.params.id);const record=id&&await model.findByPk(id);if(!record)res.status(404).json({error:'Registro não encontrado.'});return record;}
router.get('/admin/volunteers',...guard,failures(async(req,res)=>{
  if(req.user.role.name==='financeiro')return res.status(403).json({error:'Sem permissão para voluntários.'});
  const page=pageNumber(req.query.page),limit=20;
  const {rows,count}=await Volunteer.findAndCountAll({attributes:['id','name','email','phone','availability','status'],
    order:[['id','DESC']],limit,offset:(page-1)*limit});
  res.set('Cache-Control','private, no-store').json({items:rows,page,total:count,pages:Math.max(1,Math.ceil(count/limit))});
}));
router.post('/admin/volunteers',...edit,failures(async(req,res)=>{
  if(req.user.role.name==='financeiro')return res.status(403).json({error:'Sem permissão para voluntários.'});
  if(req.body?.authorization_confirmed!==true) return res.status(400).json({error:'Confirme a base de autorização do cadastro.'});
  const reference=cleaned(req.body?.authorization_reference,250,true);
  const policyVersion=cleaned(req.body?.privacy_version,60,true);
  const item=await sequelize.transaction(async transaction=>{
    const volunteer=await Volunteer.create(volunteerData(req.body),{transaction});
    await ConsentRecord.create({volunteer_id:volunteer.id,purpose:'gestao_voluntariado',
      text_version:policyVersion,
      consent_text:`Base legal/autorização arquivada pela ONG, referência interna: ${reference}`,
      granted_at:new Date(),created_at:new Date()},{transaction});
    return volunteer;
  });
  res.status(201).json({item});
}));
router.put('/admin/volunteers/:id',...edit,failures(async(req,res)=>{
  if(req.user.role.name==='financeiro')return res.status(403).json({error:'Sem permissão para voluntários.'});
  const item=await find(Volunteer,req,res);if(!item)return;
  await item.update(volunteerData(req.body));res.json({item});
}));
// Atendimento a solicitações dos titulares: retira dados pessoais sem apagar o registro.
router.post('/admin/volunteers/:id/anonymize',...edit,failures(async(req,res)=>{
  if(req.user.role.name==='financeiro')return res.status(403).json({error:'Sem permissão para voluntários.'});
  if(req.body?.confirmed!==true) return res.status(400).json({error:'Confirme a anonimização.'});
  const item=await find(Volunteer,req,res);if(!item)return;
  await sequelize.transaction(async transaction=>{
    await item.update({name:'Voluntário anonimizado',email:`voluntario-${item.id}@example.invalid`,
      phone:null,availability:null,status:'inativo'},{transaction});
    await ConsentRecord.update({revoked_at:new Date()},
      {where:{volunteer_id:item.id,revoked_at:null},transaction});
  });
  res.json({message:'Dados pessoais do voluntário anonimizados.'});
}));
router.get('/admin/campaigns',...guard,failures(async(req,res)=>{
  if(req.user.role.name==='financeiro')return res.status(403).json({error:'Sem permissão para campanhas.'});
  const page=pageNumber(req.query.page),limit=20;
  const {rows,count}=await Campaign.findAndCountAll({attributes:['id','title','slug','description','goal_cents','status'],
    order:[['id','DESC']],limit,offset:(page-1)*limit});
  res.json({items:rows,page,total:count,pages:Math.max(1,Math.ceil(count/limit))});
}));
router.post('/admin/campaigns',...edit,failures(async(req,res)=>{
  if(req.user.role.name==='financeiro')return res.status(403).json({error:'Sem permissão para campanhas.'});
  const data=campaignData(req.body);
  if(data.status==='ativa' && req.body?.publication_approved!==true) return res.status(400).json({error:'Ativação exige revisão da ONG.'});
  const item=await Campaign.create(data);res.status(201).json({item});
}));
router.put('/admin/campaigns/:id',...edit,failures(async(req,res)=>{
  const item=await find(Campaign,req,res);if(!item)return;
  if(req.user.role.name==='financeiro')return res.status(403).json({error:'Sem permissão para campanhas.'});
  const data=campaignData(req.body);
  if(data.status==='ativa' && req.body?.publication_approved!==true) return res.status(400).json({error:'Ativação exige revisão da ONG.'});
  await item.update(data);res.json({item});
}));
router.get('/public/campaigns',failures(async(req,res)=>{
  if(process.env.PUBLIC_APPROVED_CAMPAIGNS!=='true')return res.json({items:[]});
  const items=await Campaign.findAll({where:{status:'ativa'},attributes:['title','slug','description','goal_cents'],limit:20});
  res.json({items});
}));
router.get('/admin/finance',...guard,failures(async(req,res)=>{
  const page=pageNumber(req.query.page),limit=20;
  const {rows,count}=await FinanceEntry.findAndCountAll({attributes:['id','nature','source','category','project_name','campaign_name','amount_cents','description','occurred_on','evidence_reference','receipt_reference','payment_method','supplier_name','restricted_use','status','approval_required','approved_by','approved_at','created_at'],
    order:[['id','DESC']],limit,offset:(page-1)*limit});
  res.set('Cache-Control','private, no-store').json({items:rows,page,total:count,pages:Math.max(1,Math.ceil(count/limit))});
}));
router.post('/admin/finance',...edit,failures(async(req,res)=>{
  const details=financeData(req.body);
  const minApproval=Number.parseInt(process.env.FINANCE_APPROVAL_THRESHOLD_CENTS||'100000',10);
  const threshold=Number.isSafeInteger(minApproval)&&minApproval>0?minApproval:100000;
  const approval_required=details.nature==='saida'&&details.amount_cents>=threshold;
  const entry=await sequelize.transaction(async transaction=>{
    const row=await FinanceEntry.create({...details,approval_required,status:'pendente',created_by:req.user.id},{transaction});
    await financeLog(req.user.id,row.id,'criado_pendente',transaction);
    return row;
  });
  res.status(201).json({entry});
}));
router.post('/admin/finance/:id/approve',requireAuth,requireRole('admin'),requireCsrf,failures(async(req,res)=>{
  if(req.body?.confirmed!==true)return res.status(400).json({error:'Confirme a aprovação.'});
  const entry=await find(FinanceEntry,req,res);if(!entry)return;
  if(entry.status!=='pendente'||!entry.approval_required||entry.approved_at)return res.status(409).json({error:'Lançamento não está aguardando aprovação.'});
  if(entry.created_by===req.user.id)return res.status(403).json({error:'A aprovação deve ser realizada por outro administrador.'});
  await sequelize.transaction(async transaction=>{await entry.update({approved_by:req.user.id,approved_at:new Date()},{transaction});await financeLog(req.user.id,entry.id,'aprovado',transaction);});res.json({message:'Despesa aprovada. Ainda depende de conciliação.'});
}));
router.post('/admin/finance/:id/reconcile',requireAuth,requireRole('admin'),requireCsrf,failures(async(req,res)=>{
  if(process.env.ALLOW_FINANCE_RECONCILIATION!=='true') return res.status(403).json({error:'Conciliação indisponível até autorização da ONG.'});
  if(req.body?.confirmed!==true)return res.status(400).json({error:'Confirmação explícita obrigatória.'});
  const entry=await find(FinanceEntry,req,res);if(!entry)return;
  if(entry.status!=='pendente'||!entry.evidence_reference)return res.status(409).json({error:'Lançamento não pode ser conciliado sem comprovante.'});
  if(entry.approval_required&&!entry.approved_at)return res.status(409).json({error:'Despesa exige aprovação prévia por outro administrador.'});
  await sequelize.transaction(async transaction=>{await entry.update({status:'conciliado',reconciled_by:req.user.id,reconciled_at:new Date()},{transaction});await financeLog(req.user.id,entry.id,'conciliado',transaction);});res.json({message:'Lançamento conciliado.'});
}));
router.post('/admin/finance/:id/void',requireAuth,requireRole('admin'),requireCsrf,failures(async(req,res)=>{
  if(req.body?.confirmed!==true)return res.status(400).json({error:'Confirmação explícita obrigatória.'});
  const entry=await find(FinanceEntry,req,res);if(!entry)return;
  if(entry.status==='anulado')return res.status(409).json({error:'Lançamento já anulado.'});
  await sequelize.transaction(async transaction=>{await entry.update({status:'anulado',voided_at:new Date(),voided_by:req.user.id},{transaction});await financeLog(req.user.id,entry.id,'anulado',transaction);});res.json({message:'Lançamento anulado sem apagar histórico.'});
}));
router.get('/admin/reports/summary',...guard,failures(async(req,res)=>{
  const where={status:'conciliado'};
  const [incoming,outgoing,volunteers,campaigns]=await Promise.all([
    FinanceEntry.sum('amount_cents',{where:{...where,nature:'entrada'}}),
    FinanceEntry.sum('amount_cents',{where:{...where,nature:'saida'}}),
    Volunteer.count({where:{status:'ativo'}}),Campaign.count({where:{status:'ativa'}})
  ]);
  res.set('Cache-Control','private, no-store').json({ledger:{incomingCents:Number(incoming||0),outgoingCents:Number(outgoing||0),balanceCents:Number(incoming||0)-Number(outgoing||0)},
    activeVolunteers:volunteers,activeCampaigns:campaigns,
    note:'Somente lançamentos manuais conciliados. Doações Pix são contabilizadas separadamente, sem duplicidade.'});
}));
export default router;
