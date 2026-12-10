import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { Op } from 'sequelize';
import { ContactMessage, ConsentRecord, ImpactIndicator, Project, Volunteer } from '../models.js';
import { sequelize } from '../config/database.js';
import { validateContact, contactEnabled, validateVolunteerSignup, volunteerSignupEnabled } from '../utils/contactValidation.js';
import { notifyContactSaved } from '../services/contactMail.js';
import { pageNumber } from '../utils/crmValidation.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';

const router = Router();
const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7',
  legacyHeaders: false, message: { error: 'Muitas solicitações. Tente mais tarde.' } });
const volunteerLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7',
  legacyHeaders: false, message: { error: 'Muitas inscrições deste endereço. Tente novamente mais tarde.' } });

router.get('/public/capabilities', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({
    contactEnabled: contactEnabled(),
    volunteerEnabled: volunteerSignupEnabled(),
    privacy: volunteerSignupEnabled() ? { controller: process.env.PRIVACY_CONTROLLER.trim(), contact: process.env.PRIVACY_CONTACT.trim(), version: process.env.PRIVACY_POLICY_VERSION.trim() } : null
  });
});

// Inscrição pública de voluntariado: sempre entra como pendente, nunca ativa automaticamente.
router.post('/public/volunteers', volunteerLimiter, async (req, res, next) => {
  try {
    if (!volunteerSignupEnabled()) return res.status(503).json({ error: 'Inscrições de voluntariado temporariamente indisponíveis.' });
    let data;
    try { data = validateVolunteerSignup(req.body); }
    catch (err) { return res.status(400).json({ error: err.message }); }
    const item = await sequelize.transaction(async transaction => {
      const volunteer = await Volunteer.create({ ...data, status: 'pendente' }, { transaction });
      await ConsentRecord.create({
        volunteer_id: volunteer.id, purpose: 'inscricao_voluntariado',
        text_version: process.env.PRIVACY_POLICY_VERSION.trim(),
        consent_text: `A pessoa confirmou que leu o aviso de privacidade e autoriza o uso dos dados enviados para avaliação e contato sobre a inscrição de voluntariado. Controlador informado: ${process.env.PRIVACY_CONTROLLER.trim()}. Canal de privacidade: ${process.env.PRIVACY_CONTACT.trim()}.`,
        granted_at: new Date(), created_at: new Date()
      }, { transaction });
      return volunteer;
    });
    res.status(201).json({ message: 'Inscrição recebida! A equipe da ONG avaliará seu cadastro e poderá entrar em contato.', status: 'pendente' });
  } catch (error) { next(error); }
});

// Projetos publicados apenas. Os textos institucionais aprovados ficam no frontend.
router.get('/public/projects', async (req, res, next) => {
  try {
    const projects = await Project.findAll({ where: { status: 'publicado' },
      attributes: ['slug', 'title', 'description', 'category', 'objective', 'audience', 'results'], order: [['title','ASC']], limit: 30 });
    res.json({ projects: projects.map(p => ({ slug: p.slug, title: p.title, description: p.description, category:p.category, objective:p.objective, audience:p.audience, results:p.results })) });
  } catch (error) { next(error); }
});

// Métricas só são publicadas após validação institucional explícita.
router.get('/public/indicators', async (req, res, next) => {
  try {
    if (process.env.PUBLIC_VERIFIED_INDICATORS !== 'true') return res.json({ indicators: [] });
    const indicators = await ImpactIndicator.findAll({
      where: { verified_at: { [Op.ne]: null }, value: { [Op.ne]: null } },
      attributes: ['name', 'value', 'unit', 'period'], order: [['name', 'ASC']], limit: 12
    });
    res.json({ indicators: indicators.map(i => ({ name: i.name, value: i.value, unit: i.unit, period: i.period })) });
  } catch (error) { next(error); }
});

// Endpoint desativado por padrão: depende de política de privacidade aprovada pela ONG.
router.post('/public/contact', contactLimiter, async (req, res, next) => {
  try {
    if (!contactEnabled()) return res.status(503).json({ error: 'Formulário temporariamente indisponível. Use o canal oficial da ONG.' });
    let data;
    try { data = validateContact(req.body); }
    catch (err) { return res.status(400).json({ error: err.message }); }
    await sequelize.transaction(async transaction => {
      const saved = await ContactMessage.create({ ...data, status: 'novo', created_at: new Date() }, { transaction });
      await ConsentRecord.create({
        contact_message_id: saved.id,
        purpose: 'retorno_contato', text_version: process.env.PRIVACY_POLICY_VERSION,
        consent_text: 'Li o aviso de privacidade e entendo que os dados serão utilizados para resposta ao contato.',
        granted_at: new Date(), created_at: new Date()
      }, { transaction });
    });
    // Falha de e-mail não perde o contato registrado. Não expor endereço do visitante em logs.
    try { await notifyContactSaved(data); } catch { /* sem dados pessoais no log */ }
    res.status(201).json({ message: 'Mensagem recebida. A equipe poderá consultá-la no painel.' });
  } catch (error) { next(error); }
});

router.get('/admin/contact-messages', requireAuth, requireRole('admin','gestor'), async (req, res, next) => {
  try {
    const page=pageNumber(req.query.page),limit=20;
    const {rows,count}=await ContactMessage.findAndCountAll({
      attributes: ['id', 'name', 'email', 'subject', 'message', 'status', 'created_at'],
      order: [['created_at','DESC']], limit,offset:(page-1)*limit
    });
    res.set('Cache-Control','private, no-store');
    res.json({ messages:rows,page,total:count,pages:Math.max(1,Math.ceil(count/limit)) });
  } catch (error) { next(error); }
});
export default router;
