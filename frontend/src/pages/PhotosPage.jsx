import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Images } from "lucide-react";
import { projetos } from "../data/siteContent.js";
import { useGallery } from "../data/galleryStore.js";

const filtros = [
  { id: "todos", nome: "Todas" },
  { id: "cesta", nome: "Entregas de mantimentos" },
  ...projetos
    .filter((p) => p.id !== "cesta")
    .map((p) => ({ id: p.id, nome: p.nome })),
  { id: "equipe", nome: "Equipe e ações" },
];

export default function PhotosPage() {
  const [filtro, setFiltro] = useState("todos");
  const galeria = useGallery();
  const lista =
    filtro === "todos" ? galeria : galeria.filter((f) => f.projeto === filtro);
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container photos-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Voltar ao início
        </Link>
        <div className="photos-title-row">
          <div>
            <span className="section-kicker">REGISTROS DA ORGANIZAÇÃO</span>
            <h1>
              Galeria de <em>fotos.</em>
            </h1>
          </div>
        </div>
        <p className="stories-intro">
          Fotografias das ações da Solidários do Amor liberadas para publicação
          pela equipe.
        </p>
        {import.meta.env.DEV && (
          <p className="photo-caution">
            Prévia de desenvolvimento: as fotos oficiais só poderão ser
            publicadas após a ONG confirmar as autorizações necessárias.
          </p>
        )}
        <div
          className="gallery-filters"
          aria-label="Filtrar fotografias por projeto"
        >
          {filtros.map((f) => (
            <button
              type="button"
              key={f.id}
              className={`gallery-filter ${filtro === f.id ? "selected" : ""}`}
              onClick={() => setFiltro(f.id)}
              aria-pressed={filtro === f.id}
            >
              {f.nome}
            </button>
          ))}
        </div>
        {lista.length ? (
          <div className="gallery-grid">
            {lista.map((f) => (
              <figure className="gallery-item" key={f.id}>
                <img
                  src={f.imagem}
                  loading="lazy"
                  width="420"
                  height="300"
                  alt={f.alt || f.titulo}
                />
                <figcaption>
                  <Images size={16} />
                  {f.titulo}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="gallery-empty">
            Ainda não há fotografias liberadas nesta categoria.
          </p>
        )}
      </div>
    </main>
  );
}
