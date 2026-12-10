import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const pages = {
  '/': ['Início', 'Conheça as ações e os projetos sociais da Solidários do Amor.'],
  '/sobre': ['Sobre nós', 'Conheça a trajetória e a atuação da Solidários do Amor.'],
  '/projetos': ['Projetos sociais', 'Conheça as frentes de atuação e projetos sociais da ONG.'],
  '/fotos': ['Fotos', 'Galeria de imagens autorizadas das ações da ONG.'],
  '/rifa-online': ['Rifa Online', 'Consulte a disponibilidade de rifas da ONG.'],
  '/informacoes': ['Informações', 'Informações institucionais da Solidários do Amor.'],
  '/voluntariado': ['Voluntariado', 'Informações sobre voluntariado na Solidários do Amor.'],
  '/contato': ['Contato', 'Canais institucionais de contato da Solidários do Amor.'],
  '/doar': ['Doações', 'Conheça as modalidades futuras de doação da ONG.'],
  '/politica-de-privacidade': ['Privacidade', 'Informações sobre privacidade e tratamento de dados.'],
  '/termos-de-uso': ['Termos de uso', 'Condições de uso e orientações do site institucional.'],
};

function meta(name, value, attribute = 'name') {
  let tag = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

export default function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const privatePage = pathname.startsWith('/admin');
    const [title, description] = pages[pathname] || ['Página', 'Solidários do Amor — informações institucionais.'];
    const fullTitle = `${title} | Solidários do Amor`;
    document.title = fullTitle;
    meta('description', privatePage ? 'Área administrativa com acesso restrito.' : description);
    meta('robots', privatePage || import.meta.env.VITE_SITE_APPROVED !== 'true' ? 'noindex, nofollow' : 'index, follow');
    meta('og:title', fullTitle, 'property');
    meta('og:description', privatePage ? 'Área administrativa restrita.' : description, 'property');
    meta('og:type', 'website', 'property');
    meta('twitter:card', 'summary');
    // Canonical somente quando a ONG definir seu domínio homologado.
    const base = import.meta.env.VITE_SITE_URL;
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!privatePage && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/?$/i.test(base || '')) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = new URL(pathname, base).href;
    } else {
      canonical?.remove();
    }
  }, [pathname]);
  return null;
}
