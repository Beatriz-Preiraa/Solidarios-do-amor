import { useEffect, useState } from 'react';
import { api, assetUrl } from '../services/api.js';
import { galeria } from './siteContent.js';
import { institutionalPhotosApproved } from './publicMedia.js';

export const GALLERY_EVENT = 'solidarios-galeria-atualizada';

// A API publica apenas fotos aprovadas. Fotos do arquivo antigo ficam na prévia local
// ou podem ser exibidas após a confirmação de autorização da ONG.
export function useGallery() {
  const [items, setItems] = useState(institutionalPhotosApproved ? galeria : []);
  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const result = await api('/photos');
        if (mounted) {
          const aprovadas = result.photos.map(f => ({ ...f, projeto: f.project, titulo: f.title, imagem: assetUrl(f.image) }));
          setItems(institutionalPhotosApproved ? [...aprovadas, ...galeria] : aprovadas);
        }
      } catch { if (mounted) setItems(institutionalPhotosApproved ? galeria : []); }
    };
    refresh();
    window.addEventListener(GALLERY_EVENT, refresh);
    return () => { mounted = false; window.removeEventListener(GALLERY_EVENT, refresh); };
  }, []);
  return items;
}

// Transforma imagens para enviar uma cópia reduzida como WebP à API.
export function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return reject(new Error('Use uma foto JPG, PNG ou WebP.'));
    if (file.size > 10 * 1024 * 1024) return reject(new Error('O arquivo original deve ter até 10 MB.'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) { URL.revokeObjectURL(url); return reject(new Error('Falha ao abrir a imagem.')); }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const result = canvas.toDataURL('image/webp', 0.65);
      URL.revokeObjectURL(url);
      if (result.length > 2.1 * 1024 * 1024) return reject(new Error('A foto ficou muito grande. Tente outra imagem.'));
      resolve(result);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Falha ao ler fotografia.')); };
    img.src = url;
  });
}
