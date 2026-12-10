import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, HeartHandshake } from "lucide-react";
import { ong } from "../data/siteContent.js";

export default function AboutPage() {
  const [institutional, setInstitutional] = useState({});
  const [testimonials, setTestimonials] = useState([]);
  useEffect(() => {
    let live = true;
    api("/public/institutional")
      .then((data) => {
        if (live) setInstitutional(data.settings || {});
      })
      .catch(() => {});
    api("/public/testimonials")
      .then((data) => {
        if (live) setTestimonials(data.items || []);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container about-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Voltar ao início
        </Link>
        <div className="about-grid">
          <div>
            <span className="section-kicker">QUEM SOMOS</span>
            <h1>
              Amor que se multiplica <em>em cada gesto.</em>
            </h1>
            <p>
              A Solidários do Amor nasceu em <strong>abril de 2020</strong>, em
              Taboão da Serra (SP), do desejo de transformar boas intenções em
              ajuda concreta para quem mais precisa.
            </p>
            <p>
              Desde então, a organização mobiliza voluntários para levar
              alimento, acolhimento e dignidade a famílias, gestantes, idosos e
              pessoas em situação de rua.
            </p>
            <p>
              São cinco frentes de atuação reunidas pelo mesmo compromisso:
              cuidar de pessoas com respeito e proximidade.
            </p>
            <Link className="inline-arrow" to="/projetos">
              Conheça os cinco projetos <ArrowUpRight size={18} />
            </Link>
          </div>
          <aside className="about-aside">
            <HeartHandshake size={42} />
            <span>2020</span>
            <strong>Fundada em abril</strong>
            <p>
              {ong.cidade}
              <br />
              CNPJ: {ong.cnpj || "Em confirmação com a ONG"}
            </p>
          </aside>
        </div>
        {Object.entries({
          mission: "Missão",
          vision: "Visão",
          values: "Valores",
          history: "História",
        }).some(([key]) => institutional[key]) && (
          <section className="crm-public-section">
            <h2>Informações da organização</h2>
            {Object.entries({
              mission: "Missão",
              vision: "Visão",
              values: "Valores",
              history: "História",
            })
              .filter(([key]) => institutional[key])
              .map(([key, label]) => (
                <div key={key}>
                  <h3>{label}</h3>
                  <p>{institutional[key]}</p>
                </div>
              ))}
          </section>
        )}
        {testimonials.length > 0 && (
          <section className="crm-public-section">
            <h2>Depoimentos autorizados</h2>
            {testimonials.map((t) => (
              <blockquote key={t.id}>
                <p>{t.quote}</p>
                <footer>{t.author_name}</footer>
              </blockquote>
            ))}
          </section>
        )}
        <div className="about-values">
          <h2>O que move a organização?</h2>
          <div className="values-grid">
            {[
              ["Acolhimento", "Receber cada pessoa com respeito e escuta."],
              ["Constância", "Estar presente durante todo o ano."],
              ["Comunidade", "Voluntários dedicados à solidariedade."],
              ["Dignidade", "Ajuda humana e atenção genuína."],
            ].map(([t, v]) => (
              <article className="value-box" key={t}>
                <h3>{t}</h3>
                <p>{v}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
