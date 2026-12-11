
import { Router } from 'express';
import { Op } from 'sequelize';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Banner } from '../models.js';
import {
  isSupabaseStorageEnabled,
  uploadPhotoObject,
  downloadPhotoObject,
  deletePhotoObject
} from '../services/supabaseStorage.js';
import { requireAuth, requireCsrf, requireRole } from '../middlewares/auth.js';
import { parsePhotoData } from '../utils/photoUtils.js';

const router = Router();
const dir = join(dirname(fileURLToPath(import.meta.url)), '../../uploads/banners');

const auth = [requireAuth, requireRole('admin', 'gestor')];
const edit = [...auth, requireCsrf];

const imageUrl = id => `/api/v1/banners/${id}/image`;
const safeFilename = name => /^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name);

function output(banner) {
  return {
    id: banner.id,
    title: banner.title,
    description: banner.description,
    button_text: banner.button_text,
    target_url: banner.target_url,
    active: !!banner.active,
    starts_at: banner.starts_at,
    ends_at: banner.ends_at,
    sort_order: banner.sort_order,
    image: imageUrl(banner.id),
    createdAt: banner.createdAt
  };
}

function validateFields(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const buttonText = typeof body?.button_text === 'string' ? body.button_text.trim() : '';
  const targetUrl = typeof body?.target_url === 'string' ? body.target_url.trim() : '';

  if (!title || title.length > 120) {
    throw new Error('Informe um título de até 120 caracteres.');
  }

  if (!description || description.length > 300) {
    throw new Error('Informe uma descrição de até 300 caracteres.');
  }

  if (buttonText.length > 40) {
    throw new Error('O texto do botão deve ter até 40 caracteres.');
  }

  if (targetUrl) {
    const validRelative = targetUrl.startsWith('/') || targetUrl.startsWith('#');
    let validHttps = false;

    try {
      const url = new URL(targetUrl);
      validHttps = url.protocol === 'https:' && !url.username && !url.password;
    } catch {}

    if (targetUrl.length > 2048 || (!validRelative && !validHttps)) {
      throw new Error('Informe um link HTTPS válido ou um endereço interno do site.');
    }
  }

  if (buttonText && !targetUrl) {
    throw new Error('Informe o link de destino do botão.');
  }

  if (typeof body?.active !== 'boolean') {
    throw new Error('Informe se o banner ficará ativo.');
  }

  const parseDate = value => {
    if (value === null || value === undefined || value === '') return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new Error('Informe uma data válida.');
    return date;
  };

  const startsAt = parseDate(body.starts_at);
  const endsAt = parseDate(body.ends_at);

  if (startsAt && endsAt && endsAt <= startsAt) {
    throw new Error('A data final precisa ser posterior à data inicial.');
  }

  const sortOrder = Number(body.sort_order ?? 0);

  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
    throw new Error('A ordem de exibição deve ser um número entre 0 e 9999.');
  }

  return {
    title,
    description,
    button_text: buttonText || null,
    target_url: targetUrl || null,
    active: body.active,
    starts_at: startsAt,
    ends_at: endsAt,
    sort_order: sortOrder
  };
}

async function saveImage(filename, image) {
  if (isSupabaseStorageEnabled()) {
    await uploadPhotoObject(filename, image.buffer, image.mime);
    return;
  }

  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  await fs.writeFile(join(dir, filename), image.buffer, {
    flag: 'wx',
    mode: 0o600
  });
}

async function removeImage(filename) {
  if (!safeFilename(filename)) return;

  if (isSupabaseStorageEnabled()) {
    await deletePhotoObject(filename);
  } else {
    await fs.unlink(join(dir, filename)).catch(() => {});
  }
}

// Banners ativos e dentro do período de exibição.
router.get('/banners', async (req, res, next) => {
  try {
    const now = new Date();

    const banners = await Banner.findAll({
      where: {
        active: true,
        [Op.and]: [
          {
            [Op.or]: [
              { starts_at: null },
              { starts_at: { [Op.lte]: now } }
            ]
          },
          {
            [Op.or]: [
              { ends_at: null },
              { ends_at: { [Op.gte]: now } }
            ]
          }
        ]
      },
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']]
    });

    res.json({ banners: banners.map(output) });
  } catch (error) {
    next(error);
  }
});

// Imagem do banner.
router.get('/banners/:id/image', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    const banner = await Banner.findByPk(req.params.id);

    if (!banner || !safeFilename(banner.filename)) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    const now = new Date();
    const visible = banner.active &&
      (!banner.starts_at || new Date(banner.starts_at) <= now) &&
      (!banner.ends_at || new Date(banner.ends_at) >= now);

    if (!visible) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    const data = isSupabaseStorageEnabled()
      ? await downloadPhotoObject(banner.filename)
      : await fs.readFile(join(dir, banner.filename))
          .catch(error => error.code === 'ENOENT' ? null : Promise.reject(error));

    if (!data) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    res.set('Cache-Control', 'public, max-age=300')
      .set('Cross-Origin-Resource-Policy', 'same-site')
      .type(banner.mime_type)
      .send(data);
  } catch (error) {
    next(error);
  }
});

// Lista administrativa, incluindo banners inativos.
router.get('/admin/banners', auth, async (req, res, next) => {
  try {
    const banners = await Banner.findAll({
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']]
    });

    res.json({ banners: banners.map(output) });
  } catch (error) {
    next(error);
  }
});

// Cadastra um banner.
router.post('/admin/banners', edit, async (req, res, next) => {
  let filename;

  try {
    const data = validateFields(req.body);
    const image = parsePhotoData(req.body?.imageData);

    filename = `${crypto.randomUUID()}.${image.extension}`;
    await saveImage(filename, image);

    const banner = await Banner.create({
      ...data,
      filename,
      mime_type: image.mime,
      created_by: req.user.id
    });

    res.status(201).json({ banner: output(banner) });
  } catch (error) {
    if (filename) await removeImage(filename).catch(() => {});

    if (error instanceof Error &&
        /Informe|link|data|ordem|imagem|arquivo|foto|banner/i.test(error.message)) {
      return res.status(400).json({ error: error.message });
    }

    next(error);
  }
});

// Edita um banner.
router.put('/admin/banners/:id', edit, async (req, res, next) => {
  let filename;

  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    const data = validateFields(req.body);
    let image;

    if (req.body?.imageData) {
      image = parsePhotoData(req.body.imageData);
      filename = `${crypto.randomUUID()}.${image.extension}`;
      await saveImage(filename, image);
    }

    const oldFilename = banner.filename;

    await banner.update({
      ...data,
      ...(image ? {
        filename,
        mime_type: image.mime
      } : {})
    });

    if (filename) await removeImage(oldFilename).catch(() => {});

    res.json({ banner: output(banner) });
  } catch (error) {
    if (filename) await removeImage(filename).catch(() => {});

    if (error instanceof Error &&
        /Informe|link|data|ordem|imagem|arquivo|foto|banner/i.test(error.message)) {
      return res.status(400).json({ error: error.message });
    }

    next(error);
  }
});

// Exclui um banner.
router.delete('/admin/banners/:id', edit, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    const banner = await Banner.findByPk(req.params.id);

    if (!banner) {
      return res.status(404).json({ error: 'Banner não encontrado.' });
    }

    const filename = banner.filename;

    await banner.destroy();
    await removeImage(filename);

    res.json({ message: 'Banner removido.' });
  } catch (error) {
    next(error);
  }
});

export default router;
