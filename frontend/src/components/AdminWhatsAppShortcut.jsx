import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { api } from '../services/api.js';

export default function AdminWhatsAppShortcut({ compact=false }) {
  const [target,setTarget]=useState(null);
  useEffect(()=>{let alive=true;api('/admin/whatsapp').then(data=>{if(alive)setTarget(data.url||'');}).catch(()=>{if(alive)setTarget('');});return()=>{alive=false;};},[]);
  if(target===null)return null;
  if(!target)return <div className="admin-whatsapp-notice"><MessageCircle size={18}/> WhatsApp da ONG: configure o telefone institucional em <strong>Conteúdo</strong> para ativar o atalho.</div>;
  return <a className={compact?'crm-whatsapp-button':'button button-primary admin-whatsapp-button'} href={target}
    target="_blank" rel="noopener noreferrer" aria-label="Abrir WhatsApp da ONG em nova aba">
    <MessageCircle size={18}/> WhatsApp da ONG
  </a>;
}
