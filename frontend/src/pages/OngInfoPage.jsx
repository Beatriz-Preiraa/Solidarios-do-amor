import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  HeartHandshake,
  Instagram,
  ArrowUpRight,
  Info,
} from "lucide-react";
import { ong, instagramUrl } from "../data/siteContent.js";
import { api } from "../services/api.js";

export default function OngInfoPage() {
  const [indicators, setIndicators] = useState([]);
  useEffect(() => {
    let live = true;
    api("/public/indicators")
      .then((data) => {
        if (live) setIndicators(data.indicators || []);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container ong-info-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Voltar ao início
        </Link>
        <span className="section-kicker">INFORMAÇÕES DA ORGANIZAÇÃO</span>
        <h1>
          Conheça a <em>Solidários do Amor.</em>
        </h1>
        <p className="stories-intro">
          Dados institucionais conforme a apresentação de 2026 fornecida para o
          projeto. Endereço completo e demais contatos ainda dependem de
          validação.
        </p>
        <div className="ong-facts-grid">
          <article>
            <CalendarDays size={27} />
            <span>Fundação</span>
            <strong>{ong.fundacao}</strong>
          </article>
          <article>
            <MapPin size={27} />
            <span>Localização</span>
            <strong>{ong.cidade}</strong>
          </article>
          <article>
            <Info size={27} />
            <span>CNPJ informado</span>
            <strong>{ong.cnpj || "Em confirmação"}</strong>
          </article>
          <article>
            <HeartHandshake size={27} />
            <span>Áreas de atuação</span>
            <strong>5 projetos</strong>
          </article>
        </div>
        <section className="ong-info-panel">
          <h2>Indicadores de impacto</h2>
          {indicators.length ? (
            <div className="impact-grid">
              {indicators.map((i, index) => (
                <article key={index}>
                  <strong>
                    {i.value} {i.unit || ""}
                  </strong>
                  <span>{i.name}</span>
                  <small>{i.period || "Período não informado"}</small>
                </article>
              ))}
            </div>
          ) : (
            <p>
              Dados em atualização. Os números só serão exibidos após
              conferência e autorização pela ONG.
            </p>
          )}
        </section>
        <section className="ong-info-panel">
          <h2>O que fazemos?</h2>
          <p>
            Apoiamos famílias em situação de insegurança alimentar, pessoas em
            situação de rua, gestantes e seus bebês, crianças no período de
            Natal e idosos em instituições de acolhimento.
          </p>
          <Link to="/projetos" className="inline-arrow">
            Ver os projetos <ArrowUpRight size={17} />
          </Link>
        </section>
        <section className="ong-info-panel">
          <h2>Como posso participar?</h2>
          <p>
            Você pode acompanhar as ações, compartilhar a causa e manifestar
            interesse em voluntariado. Os canais de contato e doação serão
            publicados somente após a confirmação da ONG.
          </p>
          <div className="info-actions">
            <Link to="/voluntariado" className="button button-primary">
              Ser voluntário <ArrowUpRight size={17} />
            </Link>
            <a
              href={instagramUrl}
              className="button button-cream"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram oficial <Instagram size={17} />
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
