import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projetos } from "../data/siteContent.js";
import { institutionalPhotosApproved } from "../data/publicMedia.js";
import { useGallery } from "../data/galleryStore.js";
import { api } from "../services/api.js";

export default function ProjectsPage() {
  const galeria = useGallery();
  const [published, setPublished] = useState([]);
  useEffect(() => {
    let live = true;
    api("/public/projects")
      .then((data) => {
        if (live) setPublished(data.projects || []);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container stories-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Voltar ao início
        </Link>
        <p className="section-kicker">SOLIDARIEDADE EM AÇÃO</p>
        <h1>
          Nossos <em>projetos.</em>
        </h1>
        <p className="stories-intro">
          Conheça as cinco frentes de atuação descritas pela Solidários do Amor
          em sua apresentação institucional de 2026.
        </p>
        <div className="project-detail-list">
          {projetos.map((p, i) => (
            <article className="project-detail-card" key={p.id}>
              {galeria.find((f) => f.projeto === p.id) ? (
                <img
                  src={galeria.find((f) => f.projeto === p.id).imagem}
                  alt={`Registro autorizado do projeto ${p.nome}`}
                  loading="lazy"
                  width="420"
                  height="300"
                />
              ) : institutionalPhotosApproved ? (
                <img
                  src={p.imagem}
                  alt={`Registro relacionado a ${p.nome}`}
                  loading="lazy"
                  width="420"
                  height="300"
                />
              ) : (
                <div
                  className="pending-photo"
                  role="img"
                  aria-label="Fotografia aguardando autorização"
                >
                  Foto em validação
                </div>
              )}
              <div>
                <span className="section-kicker">
                  {String(i + 1).padStart(2, "0")} / {p.tipo}
                </span>
                <h2>{p.nome}</h2>
                <p className="project-quote">{p.resumo}</p>
                <p>{p.descricao}</p>
                <div className="project-detail-actions">
                  <Link to="/fotos" className="inline-arrow">
                    Ver registros das ações <ArrowUpRight size={17} />
                  </Link>
                  <Link
                    to="/voluntariado"
                    className="project-volunteer-button"
                    aria-label={`Seja voluntário no projeto ${p.nome}`}
                  >
                    Seja voluntário <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        {published.length > 0 && (
          <section className="published-projects">
            <h2>Atualizações publicadas pela organização</h2>
            <p>Registros disponibilizados pela equipe no banco de dados.</p>
            <div className="published-projects-grid">
              {published.map((p) => (
                <article key={p.slug}>
                  <h3>{p.title}</h3>
                  <p>{p.description || "Mais informações em atualização."}</p>
                </article>
              ))}
            </div>
          </section>
        )}
        <p className="photo-caution">
          Fotografias aparecem somente quando a ONG registra e autoriza sua
          publicação.
        </p>
      </div>
    </main>
  );
}
