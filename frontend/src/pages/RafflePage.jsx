import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Ticket,
  Clock3,
  ArrowUpRight,
} from "lucide-react";
import { api } from "../services/api.js";

export default function RafflePage() {
  const [raffle, setRaffle] = useState({ enabled: false, url: null });
  useEffect(() => {
    let mounted = true;
    api("/raffle")
      .then((data) => {
        if (mounted) setRaffle(data);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container raffle-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Voltar ao início
        </Link>
        <div className="raffle-hero">
          <div>
            <span className="section-kicker">PARTICIPE DA NOSSA CAUSA</span>
            <h1>
              Rifa <em>online.</em>
            </h1>
            <p>
              Acompanhe por aqui as informações sobre eventuais ações solidárias
              da ONG.
            </p>
            {raffle.enabled && raffle.url ? (
              <>
                <div className="raffle-status">
                  <ShieldCheck size={20} /> Link externo disponibilizado pela
                  organização
                </div>
                <p>
                  <a
                    className="button button-primary"
                    href={raffle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver rifa no site externo <ArrowUpRight size={18} />
                  </a>
                </p>
              </>
            ) : (
              <div className="raffle-status">
                <Clock3 size={20} /> Nenhuma campanha confirmada para divulgação
              </div>
            )}
          </div>
          <div className="raffle-ticket-graphic" aria-hidden="true">
            <Ticket size={116} strokeWidth={1.1} />
            <span>RIFA ONLINE</span>
          </div>
        </div>
        <div className="raffle-infos">
          <article>
            <Ticket size={28} />
            <h2>Como funciona?</h2>
            <p>
              Regulamento, prêmios, datas, condições e participação devem ser
              consultados diretamente no canal oficial da ação, quando
              disponível.
            </p>
          </article>
          <article>
            <ShieldCheck size={28} />
            <h2>Segurança e autorização</h2>
            <p>
              A divulgação de ações depende da verificação de requisitos legais
              e da aprovação dos responsáveis da ONG.
            </p>
          </article>
        </div>
        <div className="raffle-notice">
          <strong>Atenção:</strong> este site não realiza sorteios, cadastros,
          pagamentos ou vendas. Um link externo não é garantia de autorização
          oficial.{" "}
          <a
            href="https://www.gov.br/fazenda/pt-br/composicao/orgaos/secretaria-de-premios-e-apostas/promocao-comercial"
            target="_blank"
            rel="noopener noreferrer"
          >
            Consulte a orientação do Ministério da Fazenda{" "}
            <ArrowUpRight size={14} />
          </a>
        </div>
        <Link className="button button-primary" to="/projetos">
          Conheça nossos projetos <ArrowUpRight size={18} />
        </Link>
      </div>
    </main>
  );
}
