import { Router } from 'express';
import { RaffleSettings } from '../models.js';
import { requireAuth, requireCsrf, requireRole } from '../middlewares/auth.js';
import { validateRaffleSettings } from '../utils/photoUtils.js';

const router = Router();
router.get('/raffle', async (req, res, next) => {
  try {
    const record = await RaffleSettings.findByPk(1);
    const enabled = Boolean(record?.enabled && record?.reviewed_at && record?.external_url);
    res.json({ enabled, url: enabled ? record.external_url : null });
  } catch (error) { next(error); }
});
const admin = [requireAuth, requireRole('admin','gestor')];
router.get('/admin/raffle', admin, async (req, res, next) => {
  try {
    const record = await RaffleSettings.findByPk(1);
    res.json({ enabled: !!record?.enabled, url: record?.external_url || '', confirmed: !!record?.reviewed_at });
  } catch (error) { next(error); }
});
router.put('/admin/raffle', [...admin, requireCsrf], async (req, res, next) => {
  let data;
  try { data = validateRaffleSettings(req.body); }
  catch (error) { return res.status(400).json({ error: error.message }); }
  try {
    // Qualquer alteração no endereço exige nova confirmação de autorização.
    const previous = await RaffleSettings.findByPk(1);
    const oldUrl = previous?.external_url || null;
    if (data.enabled && oldUrl !== data.url && !data.confirmed) return res.status(400).json({ error: 'Confirme a nova autorização.' });
    const values = { external_url: data.url, enabled: data.enabled,
      reviewed_at: data.confirmed ? new Date() : null, reviewed_by: data.confirmed ? req.user.id : null };
    if (previous) await previous.update(values);
    else await RaffleSettings.create({ id: 1, ...values });
    res.json({ enabled: data.enabled, url: data.url || '', confirmed: data.confirmed });
  } catch (error) { next(error); }
});
export default router;
