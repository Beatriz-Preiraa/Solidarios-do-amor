import { Link } from 'react-router-dom';
import { ong } from '../data/siteContent.js';

export default function Brand({ light = false }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="Solidários do Amor — início">
      <img className="brand-official-logo" src={ong.logo} alt="" width="56" height="56" />
      <span className="brand-words"><strong>Solidários</strong><span>do Amor</span></span>
    </Link>
  );
}
