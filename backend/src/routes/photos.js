import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Photo } from '../models.js';
import {
  isSupabaseStorageEnabled,
  uploadPhotoObject,
  downloadPhotoObject,
  deletePhotoObject
} from '../services/supabaseStorage.js';
import {
  getSessionUser,
  requireAuth,
  requireCsrf,
  requireRole
} from '../middlewares/auth.js';
import {
  parsePhotoData,
  validatePhotoFields
} from '../utils/photoUtils.js';

const router = Router();
const dir = join(dirname(fileURLToPath(import.meta.url)), '../../uploads/gallery');
const auth = [requireAuth, requireRole('admin', 'gestor', 'editor')];
const edit = [...auth, requireCsrf];
const imageUrl = id => `/api/v1/photos/${id}/image`;

const output = photo => ({
  id: photo.id,
  project: photo.project,
  title: photo.title,
  alt: photo.alt_text,
  approved: !!photo.approved,
  image: imageUrl(photo.id),
  createdAt: photo.createdAt
});

const invalid = error =>
  error instanceof Error &&
  /Foto|foto|imagem|categoria|título|descrição|publicar|autorizada|arquivo/.test(error.message);

const safeFilename = name => /^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name);

router.get('/photos', async (req, res, next) => {
  try {
    const list = await Photo.findAll({
      where: { approved: true },
      order: [['createdAt', 'DESC']],
      limit: 100
    });

    res.json({ photos: list.map(output) });
  } catch (error) {
    next(error);
  }
});

router.get('/photos/:id/image', async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    const photo = await Photo.findByPk(req.params.id);

    if (!photo) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    if (!photo.approved) {
      const session = await getSessionUser(req);

      if (
        !session ||
        session.user.must_change_password ||
        !['admin', 'gestor', 'editor'].includes(session.user.role?.name)
      ) {
        return res.status(404).json({ error: 'Foto não encontrada.' });
      }
    }

    if (!safeFilename(photo.filename)) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    const data = isSupabaseStorageEnabled()
      ? await downloadPhotoObject(photo.filename)
      : await fs.readFile(join(dir, photo.filename)).catch(error =>
          error.code === 'ENOENT' ? null : Promise.reject(error)
        );

    if (!data) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    res
      .set('Cache-Control', 'private, no-store')
      .set('Cross-Origin-Resource-Policy', 'same-site')
      .type(photo.mime_type)
      .send(data);

  } catch (error) {
    if (error.code === 'ENOENT') {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    next(error);
  }
});

router.get('/admin/photos', auth, async (req, res, next) => {
  try {
    const page = Math.min(
      10000,
      Math.max(1, Number.parseInt(req.query.page, 10) || 1)
    );

    const limit = 20;

    const { rows, count } = await Photo.findAndCountAll({
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit
    });

    res.json({
      photos: rows.map(output),
      page,
      total: count,
      pages: Math.max(1, Math.ceil(count / limit))
    });

  } catch (error) {
    next(error);
  }
});

router.post('/admin/photos', edit, async (req, res, next) => {
  let filename;

  try {
    const data = validatePhotoFields(req.body);

    if (
      data.approved &&
      !['admin', 'gestor'].includes(req.user.role.name)
    ) {
      return res.status(403).json({
        error: 'Aprovação de foto restrita a admin ou gestor.'
      });
    }

    const image = parsePhotoData(req.body?.imageData);

    filename = `${crypto.randomUUID()}.${image.extension}`;

    if (isSupabaseStorageEnabled()) {
      await uploadPhotoObject(filename, image.buffer, image.mime);
    } else {
      await fs.mkdir(dir, { recursive: true, mode: 0o700 });

      await fs.writeFile(
        join(dir, filename),
        image.buffer,
        { flag: 'wx', mode: 0o600 }
      );
    }

    const photo = await Photo.create({
      ...data,
      filename,
      mime_type: image.mime,
      approved_by: data.approved ? req.user.id : null,
      approved_at: data.approved ? new Date() : null
    });

    res.status(201).json({ photo: output(photo) });

  } catch (error) {
    if (filename) {
      if (isSupabaseStorageEnabled()) {
        await deletePhotoObject(filename).catch(() => {});
      } else {
        await fs.unlink(join(dir, filename)).catch(() => {});
      }
    }

    if (invalid(error)) {
      return res.status(400).json({ error: error.message });
    }

    next(error);
  }
});

router.put('/admin/photos/:id', edit, async (req, res, next) => {
  let filename;

  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    const photo = await Photo.findByPk(req.params.id);

    if (!photo) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    if (photo.approved && req.user.role.name === 'editor') {
      return res.status(403).json({
        error: 'Somente admin ou gestor pode editar fotos publicadas.'
      });
    }

    const data = validatePhotoFields(req.body);

    if (
      data.approved &&
      !['admin', 'gestor'].includes(req.user.role.name)
    ) {
      return res.status(403).json({
        error: 'Aprovação de foto restrita a admin ou gestor.'
      });
    }

    let newImage;

    if (req.body?.imageData) {
      newImage = parsePhotoData(req.body.imageData);
      filename = `${crypto.randomUUID()}.${newImage.extension}`;

      if (isSupabaseStorageEnabled()) {
        await uploadPhotoObject(filename, newImage.buffer, newImage.mime);
      } else {
        await fs.mkdir(dir, { recursive: true, mode: 0o700 });

        await fs.writeFile(
          join(dir, filename),
          newImage.buffer,
          { flag: 'wx', mode: 0o600 }
        );
      }
    }

    const oldFilename = photo.filename;

    await photo.update({
      ...data,
      ...(newImage ? {
        filename,
        mime_type: newImage.mime
      } : {}),
      approved_by: data.approved ? req.user.id : null,
      approved_at: data.approved ? new Date() : null
    });

    if (filename && safeFilename(oldFilename)) {
      if (isSupabaseStorageEnabled()) {
        await deletePhotoObject(oldFilename).catch(() => {});
      } else {
        await fs.unlink(join(dir, oldFilename)).catch(() => {});
      }
    }

    res.json({ photo: output(photo) });

  } catch (error) {
    if (filename) {
      if (isSupabaseStorageEnabled()) {
        await deletePhotoObject(filename).catch(() => {});
      } else {
        await fs.unlink(join(dir, filename)).catch(() => {});
      }
    }

    if (invalid(error)) {
      return res.status(400).json({ error: error.message });
    }

    next(error);
  }
});

router.delete('/admin/photos/:id', edit, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    const photo = await Photo.findByPk(req.params.id);

    if (!photo) {
      return res.status(404).json({ error: 'Foto não encontrada.' });
    }

    if (photo.approved && req.user.role.name === 'editor') {
      return res.status(403).json({
        error: 'Somente admin ou gestor pode excluir fotos publicadas.'
      });
    }

    const filename = photo.filename;

    await photo.destroy();

    if (safeFilename(filename)) {
      if (isSupabaseStorageEnabled()) {
        await deletePhotoObject(filename);
      } else {
        await fs.unlink(join(dir, filename)).catch(() => {});
      }
    }

    res.json({ message: 'Foto removida.' });

  } catch (error) {
    next(error);
  }
});

export default router;