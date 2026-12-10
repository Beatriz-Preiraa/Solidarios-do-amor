import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
export default function NotFound() {
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container info-wrap">
        <div className="info-card">
          <span className="section-kicker">ERRO 404</span>
          <h1>Página não encontrada.</h1>
          <p>
            Este endereço não existe. Volte ao início para continuar navegando.
          </p>
          <Link to="/" className="button button-primary">
            <ArrowLeft size={17} /> Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
