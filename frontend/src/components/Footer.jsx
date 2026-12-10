import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Instagram, MapPin } from 'lucide-react';
import Brand from './Brand.jsx';
import { instagramUrl, ong } from '../data/siteContent.js';

export default function Footer() {
  return <footer className="footer">
    <div className="page-container footer-spotlight">
      <div className="footer-spotlight-copy"><span className="footer-spotlight-label"><Heart size={17}/> JUNTE-SE A ESSA HISTÓRIA</span><h2>O próximo gesto de amor <em>pode ser o seu.</em></h2><p>Conheça os projetos e acompanhe as atividades da organização.</p></div>
      <Link to="/projetos" className="button button-primary button-large footer-spotlight-button">Conhecer projetos <ArrowUpRight size={18}/></Link>
    </div>
    <div className="page-container"><div className="footer-top">
      <div className="footer-about"><Brand light/><p>Solidariedade em ação desde abril de 2020 em Taboão da Serra. Informação institucional baseada em apresentação fornecida para o projeto.</p><span className="footer-legal-note">Site em desenvolvimento. Confirmar uso público das imagens com a ONG.</span></div>
      <div className="footer-links"><h3>Explore</h3><Link to="/sobre">Sobre nós</Link><Link to="/projetos">Projetos</Link><Link to="/informacoes">Informações</Link><Link to="/fotos">Fotos</Link></div>
      <div className="footer-links"><h3>Participe</h3><Link to="/rifa-online">Rifa online</Link><Link to="/voluntariado">Seja voluntário</Link><Link to="/doar">Doações</Link><Link to="/contato">Contato</Link><Link to="/politica-de-privacidade">Privacidade</Link></div>
      <div className="footer-contact"><h3>Acompanhe a ONG</h3><p><MapPin size={15}/> {ong.cidade}</p>{ong.cnpj && <p>CNPJ: {ong.cnpj}</p>}<a href={instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={17}/> @solidarios_doamor <ArrowUpRight size={14}/></a></div>
    </div><div className="footer-bottom"><span>© {new Date().getFullYear()} Solidários do Amor · Protótipo em desenvolvimento.</span><span>Feito com <Heart size={13} fill="currentColor"/> e propósito.</span></div></div>
  </footer>;
}
