import { Router } from 'express';
import { Op, QueryTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import { requireAuth, requireRole, requireCsrf } from '../middlewares/auth.js';
import { pageNumber, validId } from '../utils/crmValidation.js';
import { cleaned } from '../utils/crmValidation.js';
import { contactData, caseData, stockItemData, movementData, deliveryData } from '../utils/integratedCrmValidation.js';
import { CrmContact,CrmCase,CrmStockItem,CrmStockMovement,CrmDelivery,CrmActivityLog,FinanceEntry,Donation,SiteSetting } from '../models.js';
const router=Router();
const roles=(...allowed)=>[requireAuth,requireRole(...allowed)];
const write=(...allowed)=>[...roles(...allowed),requireCsrf];
const management=['admin','gestor'];
const warehouse=['admin','gestor','estoque'];
const reporting=['admin','gestor','financeiro','estoque','voluntariado'];
const wrap=fn=>async(req,res,next)=>{try{await fn(req,res);}catch(err){
  if(err.name==='SequelizeForeignKeyConstraintError')return res.status(400).json({error:'Registro relacionado não encontrado.'});
  if(err.name==='SequelizeUniqueConstraintError')return res.status(409).json({error:'Registro já existente.'});
  if(err instanceof Error&&(/inválid|obrigatóri|Autorização|Preencha|Campo|Estoque|insuficiente|Quantidade|Data|Referência|Disponibilidade|Não é/.test(err.message)))
    return res.status(400).json({error:err.message});
  next(err);
}};
const audit=async(actor,module,record,event,transaction)=>CrmActivityLog.create({actor_id:actor,module,record_id:record,event,happened_at:new Date()},{transaction});
const paging=req=>{const page=pageNumber(req.query.page);return {page,limit:30,offset:(page-1)*30};};
const result=(rows,count,p)=>({items:rows,total:count,page:p.page,pages:Math.max(1,Math.ceil(count/p.limit))});
const idValue=req=>{const id=validId(req.params.id);if(!id)throw new Error('Identificador inválido.');return id;};
const protectedResponse=(req,res,next)=>{res.set('Cache-Control','private, no-store');next();};
router.use('/admin/crm-integrado',protectedResponse);

// WhatsApp é configurado pela ONG em Conteúdo > Telefone institucional.
// Não gera link para números ausentes ou não validados.
router.get('/admin/whatsapp',...roles(...reporting,'editor'),wrap(async(req,res)=>{
  const setting=await SiteSetting.findOne({where:{setting_key:'contact_phone'}});
  let number=(setting?.setting_value||'').replace(/\D/g,'');
  if(/^\d{10,11}$/.test(number))number=`55${number}`;
  const valid=/^55\d{10,11}$/.test(number);
  res.set('Cache-Control','private, no-store').json({configured:valid,url:valid?`https://wa.me/${number}`:null});
}));
router.get('/admin/crm-integrado/contacts',...roles(...management),wrap(async(req,res)=>{
  const p=paging(req),where={};
  if(['doador','parceiro','fornecedor','beneficiario'].includes(req.query.kind))where.kind=req.query.kind;
  const {rows,count}=await CrmContact.findAndCountAll({where,order:[['id','DESC']],limit:p.limit,offset:p.offset});
  res.json(result(rows,count,p));
}));
router.post('/admin/crm-integrado/contacts',...write(...management),wrap(async(req,res)=>{
  const data=contactData(req.body);
  const item=await sequelize.transaction(async transaction=>{
    const row=await CrmContact.create({...data,created_by:req.user.id},{transaction});
    await audit(req.user.id,'cadastros',row.id,'criado',transaction);return row;
  });res.status(201).json({item});
}));
router.put('/admin/crm-integrado/contacts/:id',...write(...management),wrap(async(req,res)=>{
  const row=await CrmContact.findByPk(idValue(req));if(!row)return res.status(404).json({error:'Cadastro não encontrado.'});
  if(row.status==='anonimizado')return res.status(409).json({error:'Cadastro anonimizado não pode ser reidentificado.'});
  await sequelize.transaction(async t=>{await row.update(contactData(req.body),{transaction:t});await audit(req.user.id,'cadastros',row.id,'atualizado',t);});
  res.json({item:row});
}));
router.post('/admin/crm-integrado/contacts/:id/anonymize',...write(...management),wrap(async(req,res)=>{
  if(req.body?.confirmed!==true)return res.status(400).json({error:'Confirme a anonimização.'});
  const row=await CrmContact.findByPk(idValue(req));if(!row)return res.status(404).json({error:'Cadastro não encontrado.'});
  await sequelize.transaction(async t=>{await row.update({name:'Registro anonimizado',email:null,phone:null,whatsapp_consent:false,
    consent_reference:null,notes:null,status:'anonimizado'},{transaction:t});await audit(req.user.id,'cadastros',row.id,'anonimizado',t);});
  res.json({message:'Dados de identificação anonimizados.'});
}));
router.get('/admin/crm-integrado/cases',...roles(...management,'voluntariado'),wrap(async(req,res)=>{
  const p=paging(req),where={};
  if(['promessa','recorrencia','atendimento','parceria','rifa_evento','voluntariado'].includes(req.query.kind))where.kind=req.query.kind;
  if(req.user.role.name==='voluntariado')where.kind='voluntariado';
  const {rows,count}=await CrmCase.findAndCountAll({where,order:[['id','DESC']],limit:p.limit,offset:p.offset});res.json(result(rows,count,p));
}));
router.post('/admin/crm-integrado/cases',...write(...management,'voluntariado'),wrap(async(req,res)=>{
  const data=caseData(req.body);
  if(req.user.role.name==='voluntariado'&&data.kind!=='voluntariado')return res.status(403).json({error:'Sem permissão para este tipo.'});
  const item=await sequelize.transaction(async t=>{const row=await CrmCase.create({...data,created_by:req.user.id},{transaction:t});await audit(req.user.id,'atividades',row.id,'criado',t);return row;});
  res.status(201).json({item});
}));
router.put('/admin/crm-integrado/cases/:id',...write(...management,'voluntariado'),wrap(async(req,res)=>{
  const row=await CrmCase.findByPk(idValue(req));if(!row)return res.status(404).json({error:'Atividade não encontrada.'});
  const data=caseData(req.body);
  if(req.user.role.name==='voluntariado'&&(row.kind!=='voluntariado'||data.kind!=='voluntariado'))return res.status(403).json({error:'Sem permissão para este tipo.'});
  // Lançamentos/compromissos não transformam automaticamente valores prometidos em recebidos.
  await sequelize.transaction(async t=>{await row.update(data,{transaction:t});await audit(req.user.id,'atividades',row.id,'atualizado',t);});res.json({item:row});
}));
router.get('/admin/crm-integrado/stock',...roles(...warehouse),wrap(async(req,res)=>{
  const p=paging(req);
  const [items,count]=await Promise.all([
    sequelize.query(`SELECT i.*,COALESCE(SUM(CASE WHEN m.kind='entrada' THEN m.quantity ELSE -m.quantity END),0) AS balance
      FROM crm_stock_items i LEFT JOIN crm_stock_movements m ON m.item_id=i.id
      GROUP BY i.id ORDER BY i.id DESC LIMIT :limit OFFSET :offset`,
      {replacements:{limit:p.limit,offset:p.offset},type:QueryTypes.SELECT}),CrmStockItem.count()]);
  res.json(result(items,count,p));
}));
router.post('/admin/crm-integrado/stock',...write(...warehouse),wrap(async(req,res)=>{
  const data=stockItemData(req.body);
  const item=await sequelize.transaction(async t=>{const row=await CrmStockItem.create({...data,created_by:req.user.id},{transaction:t});await audit(req.user.id,'estoque_itens',row.id,'criado',t);return row;});
  res.status(201).json({item});
}));
router.put('/admin/crm-integrado/stock/:id',...write(...warehouse),wrap(async(req,res)=>{
  const row=await CrmStockItem.findByPk(idValue(req));if(!row)return res.status(404).json({error:'Produto não encontrado.'});
  await sequelize.transaction(async t=>{await row.update(stockItemData(req.body),{transaction:t});await audit(req.user.id,'estoque_itens',row.id,'atualizado',t);});res.json({item:row});
}));
router.get('/admin/crm-integrado/movements',...roles(...warehouse),wrap(async(req,res)=>{
  const p=paging(req);const {rows,count}=await CrmStockMovement.findAndCountAll({order:[['id','DESC']],limit:p.limit,offset:p.offset});
  res.json(result(rows,count,p));
}));
router.post('/admin/crm-integrado/movements',...write(...warehouse),wrap(async(req,res)=>{
  const data=movementData(req.body);
  if(!data.item_id)throw new Error('Produto obrigatório.');
  const item=await sequelize.transaction(async t=>{
    const stock=await CrmStockItem.findByPk(data.item_id,{transaction:t,lock:t.LOCK.UPDATE});
    if(!stock)throw new Error('Produto inválido.');
    const row=await CrmStockMovement.create({...data,kind:'entrada',created_by:req.user.id},{transaction:t});
    await audit(req.user.id,'estoque_movimentos',row.id,'entrada',t);return row;
  });res.status(201).json({item});
}));
router.get('/admin/crm-integrado/deliveries',...roles(...warehouse),wrap(async(req,res)=>{
  const p=paging(req);const {rows,count}=await CrmDelivery.findAndCountAll({order:[['id','DESC']],limit:p.limit,offset:p.offset});res.json(result(rows,count,p));
}));
router.post('/admin/crm-integrado/deliveries',...write(...warehouse),wrap(async(req,res)=>{
  const data=deliveryData(req.body);
  if(!Array.isArray(req.body?.items)||!req.body.items.length||req.body.items.length>30)
    throw new Error('Preencha os produtos e quantidades da entrega.');
  const lines=req.body.items.map(x=>movementData({...x,occurred_on:data.delivered_on,project_name:data.project_name}));
  if(lines.some(x=>!x.item_id))throw new Error('Produto obrigatório.');
  // Ordena e bloqueia o produto no banco antes do cálculo do saldo.
  const itemIds=[...new Set(lines.map(x=>x.item_id))].sort((a,b)=>a-b);
  const delivery=await sequelize.transaction(async t=>{
    const stocks=await CrmStockItem.findAll({where:{id:{[Op.in]:itemIds}},order:[['id','ASC']],transaction:t,lock:t.LOCK.UPDATE});
    if(stocks.length!==itemIds.length)throw new Error('Produto inválido.');
    const existing=await CrmStockMovement.findAll({where:{item_id:{[Op.in]:itemIds}},transaction:t});
    const balances=new Map(itemIds.map(id=>[id,0]));
    for(const row of existing)balances.set(row.item_id,balances.get(row.item_id)+(row.kind==='entrada'?1:-1)*Number(row.quantity));
    for(const line of lines){const remain=balances.get(line.item_id)-line.quantity;
      if(remain< -0.0001)throw new Error('Estoque insuficiente para essa entrega.');balances.set(line.item_id,remain);}
    if(data.beneficiary_id){const target=await CrmContact.findByPk(data.beneficiary_id,{transaction:t});
      if(!target||target.kind!=='beneficiario')throw new Error('Beneficiário inválido.');}
    const record=await CrmDelivery.create({...data,created_by:req.user.id},{transaction:t});
    for(const line of lines){const mov=await CrmStockMovement.create({...line,kind:'saida',delivery_id:record.id,created_by:req.user.id},{transaction:t});
      await audit(req.user.id,'estoque_movimentos',mov.id,'saida',t);}
    await audit(req.user.id,'entregas',record.id,'criado',t);return record;
  });res.status(201).json({item:delivery});
}));
router.get('/admin/crm-integrado/audit',...roles('admin','gestor'),wrap(async(req,res)=>{
  const p=paging(req);const {rows,count}=await CrmActivityLog.findAndCountAll({order:[['id','DESC']],limit:p.limit,offset:p.offset});res.json(result(rows,count,p));
}));
router.get('/admin/crm-integrado/summary',...roles(...reporting),wrap(async(req,res)=>{
  const [contacts,caseCounts,stock,deliveries,hours,pending,manualIn,manualOut,pixAmount,expiring]=await Promise.all([
    CrmContact.count(),
    sequelize.query('SELECT kind,status,COUNT(*) AS total FROM crm_cases GROUP BY kind,status',{type:QueryTypes.SELECT}),
    sequelize.query(`SELECT i.id,i.name,i.category,i.unit,i.min_quantity,
      COALESCE(SUM(CASE WHEN m.kind='entrada' THEN m.quantity ELSE -m.quantity END),0) AS balance
      FROM crm_stock_items i LEFT JOIN crm_stock_movements m ON i.id=m.item_id GROUP BY i.id ORDER BY i.name`,{type:QueryTypes.SELECT}),
    sequelize.query('SELECT project_name,COUNT(*) AS deliveries,SUM(people_reached) AS people FROM crm_deliveries GROUP BY project_name',{type:QueryTypes.SELECT}),
    CrmCase.sum('hours',{where:{kind:'voluntariado',status:{[Op.in]:['concluido','presente']}}}),
    CrmCase.sum('amount_cents',{where:{kind:{[Op.in]:['promessa','recorrencia']},status:{[Op.notIn]:['cancelado','concluido','recebido']}}}),
    FinanceEntry.sum('amount_cents',{where:{status:'conciliado',nature:'entrada'}}),
    FinanceEntry.sum('amount_cents',{where:{status:'conciliado',nature:'saida'}}),
    Donation.sum('amount_cents',{where:{mode:'real',status:'confirmado'}}),
    CrmStockMovement.findAll({where:{kind:'entrada',expires_on:{[Op.between]:[new Date().toISOString().slice(0,10),new Date(Date.now()+30*86400000).toISOString().slice(0,10)]}},attributes:['item_id','quantity','expires_on','lot'],order:[['expires_on','ASC']],limit:30})
  ]);
  const perProject={};let reached=0,deliveryCount=0;
  for(const d of deliveries){reached+=Number(d.people||0);deliveryCount+=Number(d.deliveries||0);perProject[d.project_name]=Number(d.people||0);}
  const [monthly,spending,donorCounts,households]=await Promise.all([
    sequelize.query(`SELECT TO_CHAR(occurred_on, 'YYYY-MM') AS period,nature,project_name,SUM(amount_cents) AS total_cents
      FROM finance_entries WHERE status='conciliado' GROUP BY period,nature,project_name ORDER BY period DESC LIMIT 120`,{type:QueryTypes.SELECT}),
    sequelize.query(`SELECT category,project_name,SUM(amount_cents) AS total_cents
      FROM finance_entries WHERE status='conciliado' AND nature='saida' GROUP BY category,project_name ORDER BY total_cents DESC LIMIT 80`,{type:QueryTypes.SELECT}),
    sequelize.query(`SELECT (SELECT COUNT(*) FROM donors WHERE anonymized_at IS NULL) AS total,
      (SELECT COUNT(*) FROM donors WHERE anonymized_at IS NULL AND created_at>=(CURRENT_TIMESTAMP - INTERVAL '30 days')) AS new_month,
      (SELECT COUNT(*) FROM donors d WHERE d.anonymized_at IS NULL AND NOT EXISTS
        (SELECT 1 FROM donations p WHERE p.donor_id=d.id AND p.mode='real' AND p.status='confirmado' AND p.paid_at >= (CURRENT_TIMESTAMP - INTERVAL '180 days'))) AS inactive`,{type:QueryTypes.SELECT}),
    CrmContact.count({where:{kind:'beneficiario',status:{[Op.ne]:'anonimizado'}}})
  ]);
  // Doações Pix confirmadas e lançamentos manuais são exibidos separadamente para evitar dupla contagem.
  res.json({contacts,cases:caseCounts,stock,deliveries:deliveryCount,peopleReached:reached,
    projectReach:perProject,monthly,spending,donors:donorCounts[0]||{total:0,new_month:0,inactive:0},households,volunteerHours:Number(hours||0),promisedCents:Number(pending||0),
    manualIncomingCents:Number(manualIn||0),manualOutgoingCents:Number(manualOut||0),
    manualBalanceCents:Number(manualIn||0)-Number(manualOut||0),confirmedPixCents:Number(pixAmount||0),
    expiring:expiring.map(row=>({item_id:row.item_id,quantity:row.quantity,expires_on:row.expires_on,lot:row.lot})),
    note:'Saldo apenas de lançamentos manuais conciliados. Doações Pix confirmadas são separadas. Alertas de vencimento referem-se a entradas por lote e devem ser conferidos com as saídas.'});
}));
router.get('/admin/crm-integrado/export-finance.csv',...roles('admin','gestor','financeiro'),wrap(async(req,res)=>{
  const rows=await FinanceEntry.findAll({order:[['occurred_on','DESC'],['id','DESC']],limit:10000});
  const csvField=x=>'"'+String(x??'').replaceAll('"','""').replace(/^[=+@\-]/,'\u0027$&')+'"';
  const cols=['id','occurred_on','nature','source','category','project_name','campaign_name','description','amount_cents','status','payment_method','evidence_reference','receipt_reference'];
  const csv='\ufeff'+cols.join(';')+'\r\n'+rows.map(r=>cols.map(k=>csvField(r[k])).join(';')).join('\r\n');
  res.set({'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="crm-financeiro.csv"','Cache-Control':'private, no-store'}).send(csv);
}));
export default router;
