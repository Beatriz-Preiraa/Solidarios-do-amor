import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Instagram, HeartHandshake } from 'lucide-react';
import Brand from './Brand.jsx';
import { navItems, instagramUrl } from '../data/siteContent.js';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const firstLink = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    firstLink.current?.focus();
    const onKey = event => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="top-note">
        <div className="page-container top-note-inner">
          <span className="top-note-message"><HeartHandshake size={16} aria-hidden="true"/> A solidariedade começa com você. <span className="top-note-detail">Acompanhe as ações da Solidários do Amor.</span></span>
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="top-note-link">Conheça nossas ações <ArrowUpRight size={15} aria-hidden="true"/></a>
        </div>
      </div>
      <header className="site-header">
        <div className="page-container header-inner">
          <div onClick={closeMenu}><Brand /></div>
          <nav className="desktop-nav" aria-label="Menu principal">
            {navItems.map((item) => <NavLink end={item.to === '/'} key={item.to} to={item.to} className={({isActive}) => `nav-item ${isActive ? 'nav-active' : ''}`}>{item.label}</NavLink>)}
          </nav>
          <div className="header-actions">
            <a className="social-header-link" href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram oficial da ONG (nova aba)"><Instagram size={19}/></a>
            <Link className="button button-primary donate-button donate-emphasis" to="/doar">Doe agora <ArrowUpRight size={17}/></Link>
            <button ref={menuButton} className="mobile-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="mobile-nav">
              {menuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-nav" className="mobile-nav" aria-label="Menu para celular">
            {navItems.map((item, index) => <NavLink ref={index === 0 ? firstLink : undefined} key={item.to} end={item.to === '/'} onClick={closeMenu} to={item.to}>{item.label}</NavLink>)}
            <a className="mobile-instagram" href={instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={19}/> Visite nosso Instagram</a>
            <Link onClick={closeMenu} className="button button-primary" to="/doar">Doe agora <ArrowUpRight size={17} /></Link>
          </nav>
        )}
      </header>
    </>
  );
}
