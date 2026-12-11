import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  HandHeart,
  HeartHandshake,
  Instagram,
  MapPin,
  Images,
  Ticket,
  Heart,
} from "lucide-react";
import { photos, instagramUrl, projetos } from "../data/siteContent.js";
import { institutionalPhotosApproved } from "../data/publicMedia.js";
import { useGallery } from "../data/galleryStore.js";
import { useEffect, useState } from "react";
import { api, assetUrl } from "../services/api.js";

export default function Home() {
  const galeria = useGallery();

  const [banners, setBanners] = useState([]);

  useEffect(() => {
    let active = true;

    api("/banners")
      .then((result) => {
        if (active) setBanners(result.banners || []);
      })
      .catch(() => {
        if (active) setBanners([]);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main id="conteudo">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-media" aria-hidden="true">
          <img
            className="hero-backdrop-image"
            src={photos.hero}
            alt=""
            width="640"
            height="480"
            fetchPriority="high"
          />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="page-container hero-content">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="little-sun" aria-hidden="true" /> ONG SOLIDÁRIOS
              DO AMOR · TABOÃO DA SERRA
            </p>
            <h1 id="hero-title">
              Pequenas ações.
              <br />
              <em>Grandes transformações.</em>
            </h1>
            <p className="hero-description">
              Desde abril de 2020, cuidado, alimento e acolhimento transformam
              gestos de solidariedade em ajuda concreta.
            </p>
            <div
              className="hero-buttons hero-participation-buttons"
              aria-label="Como ajudar a ONG"
            >
              <Link
                className="button hero-participation-btn hero-donate-cta"
                to="/doar"
              >
                <HandHeart size={19} aria-hidden="true" /> Doe agora
              </Link>
              <Link
                className="button hero-participation-btn hero-partner-cta"
                to="/contato"
              >
                <Building2 size={19} aria-hidden="true" /> Seja uma empresa
                amiga
              </Link>
              <Link
                className="button hero-participation-btn hero-volunteer-cta"
                to="/voluntariado"
              >
                <HeartHandshake size={19} aria-hidden="true" /> Seja voluntário
              </Link>
            </div>
            <div className="hero-caption">
              <HeartHandshake size={18} /> Amor que se multiplica a cada gesto
              de solidariedade.
            </div>
          </div>
        </div>
        <div className="hero-photo-note">
          Identidade visual da Solidários do Amor
        </div>
      </section>
      {banners.length > 0 && (
  <section
    aria-label="Divulgações e campanhas"
    style={{
      padding: "32px 20px",
      background: "#faf7f1",
    }}
  >
    <div
      className="page-container"
      style={{
        display: "grid",
        gap: "24px",
      }}
    >
      {banners.map((banner) => (
        <article
          key={banner.id}
          style={{
            position: "relative",
            minHeight: "280px",
            borderRadius: "18px",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            background: "#573d32",
            color: "#fff",
          }}
        >
          <img
            src={assetUrl(banner.image)}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(90deg, rgba(35,24,20,.88), rgba(35,24,20,.25))",
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 1,
              padding: "36px",
              maxWidth: "650px",
            }}
          >
            <span style={{ fontSize: "13px", fontWeight: 700 }}>
              SOLIDÁRIOS DO AMOR
            </span>

            <h2 style={{ fontSize: "clamp(26px, 4vw, 42px)", margin: "12px 0" }}>
              {banner.title}
            </h2>

            <p style={{ fontSize: "17px", lineHeight: 1.6 }}>
              {banner.description}
            </p>

            {banner.button_text && banner.target_url && (
              <a
                href={banner.target_url}
                target={banner.target_url.startsWith("https://") ? "_blank" : undefined}
                rel={banner.target_url.startsWith("https://") ? "noopener noreferrer" : undefined}
                className="button button-primary"
                style={{
                  display: "inline-flex",
                  marginTop: "18px",
                  textDecoration: "none",
                }}
              >
                {banner.button_text}
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  </section>
)}
      <div className="hero-value-strip">
        <div className="page-container hero-value-inner">
          <span>
            <HeartHandshake size={19} /> Desde abril de 2020
          </span>
          <span>
            <HandHeart size={19} /> 5 frentes de atuação
          </span>
          <span>
            <MapPin size={19} /> Taboão da Serra · SP
          </span>
          <a href="#projetos">
            Nossos projetos <ArrowRight size={17} />
          </a>
        </div>
      </div>

      <section className="purpose-section" id="proposito">
        <div className="page-container purpose-grid">
          <div className="purpose-aside">
            <span className="section-kicker">01 / QUEM SOMOS</span>
            <div className="decorative-plus">+</div>
          </div>
          <div>
            <h2>
              Transformando solidariedade <em>em cuidado real.</em>
            </h2>
            <p>
              A Solidários do Amor nasceu em abril de 2020, em Taboão da Serra
              (SP). A organização atua levando alimento, acolhimento e dignidade
              a famílias, gestantes, idosos e pessoas em situação de rua.
            </p>
            <Link to="/sobre" className="inline-arrow">
              Conheça nossa história <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="ong-projects-section" id="projetos">
        <div className="page-container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">02 / NOSSAS AÇÕES</span>
              <h2>
                Cinco projetos.
                <br />
                <em>Um só propósito.</em>
              </h2>
            </div>
            <p>
              Conheça as cinco frentes de atuação apresentadas pela ONG. As
              imagens das ações serão exibidas após revisão das autorizações
              pela organização.
            </p>
          </div>
          <div className="ong-projects-grid">
            {projetos.map((p, i) => (
              <article className="ong-project-card" key={p.id}>
                {institutionalPhotosApproved ? (
                  <img
                    src={p.imagem}
                    alt={`Registro do projeto ${p.nome}`}
                    width="420"
                    height="300"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="pending-photo"
                    role="img"
                    aria-label="Fotografia aguardando autorização"
                  >
                    Fotografia em validação
                  </div>
                )}
                <div className="ong-project-card-body">
                  <span>
                    {String(i + 1).padStart(2, "0")} · {p.tipo}
                  </span>
                  <h3>{p.nome}</h3>
                  <p>{p.resumo}</p>
                  <div className="ong-project-actions">
                    <Link to="/projetos">
                      Conheça o projeto <ArrowUpRight size={16} />
                    </Link>
                    <Link
                      to="/voluntariado"
                      className="project-volunteer-button"
                      aria-label={`Seja voluntário no projeto ${p.nome}`}
                    >
                      Seja voluntário <HeartHandshake size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="photo-caution">
            Prévia interna: uso público das fotografias depende da autorização
            de imagem da ONG e das pessoas retratadas.
          </p>
        </div>
      </section>

      <section className="home-gallery-section">
        <div className="page-container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                03 / NOSSA HISTÓRIA EM IMAGENS
              </span>
              <h2>
                Fotografias que <em>contam histórias.</em>
              </h2>
            </div>
            <p>
              Registros da apresentação institucional da Solidários do Amor.
            </p>
          </div>
          {galeria.length ? (
            <div className="home-gallery-grid">
              {galeria.slice(0, 4).map((f) => (
                <Link to="/fotos" className="home-gallery-photo" key={f.id}>
                  <img
                    src={f.imagem}
                    alt={f.alt}
                    loading="lazy"
                    width="420"
                    height="300"
                  />
                  <span>
                    {f.titulo} <ArrowUpRight size={16} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="gallery-empty">
              Fotos em atualização: acompanhe a galeria quando os registros
              forem liberados.
            </p>
          )}
          <Link to="/fotos" className="button button-primary gallery-more">
            Ver galeria completa <Images size={17} />
          </Link>
        </div>
      </section>

      <section className="raffle-teaser">
        <div className="page-container raffle-teaser-grid">
          <div className="raffle-teaser-icon">
            <Ticket size={72} strokeWidth={1.35} />
          </div>
          <div>
            <span className="section-kicker">04 / RIFA ONLINE</span>
            <h2>
              Uma nova forma de <em>apoiar a causa.</em>
            </h2>
            <p>
              Estamos preparando este espaço. Não há sorteios nem venda de
              números disponíveis. Uma eventual campanha só será divulgada após
              as autorizações legais necessárias.
            </p>
            <Link className="button button-primary" to="/rifa-online">
              Saiba mais sobre a rifa <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="involvement-section">
        <div className="page-container involvement-grid">
          <div className="involvement-art">
            <span className="circle-art outer">
              <span className="circle-art middle">
                <HandHeart size={78} strokeWidth={1.25} />
              </span>
            </span>
          </div>
          <div className="involvement-copy">
            <span className="section-kicker">05 / FAÇA PARTE</span>
            <h2>
              Todo gesto conta.
              <br />
              <em>O seu também.</em>
            </h2>
            <p>
              Seja voluntário, compartilhe a causa ou acompanhe as ações da
              organização.
            </p>
            <div className="involvement-links">
              <Link to="/voluntariado" className="button button-cream">
                Seja voluntário <Heart size={19} />
              </Link>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link light"
              >
                Acompanhar no Instagram <Instagram size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="final-cta">
        <div className="page-container final-cta-inner">
          <div>
            <span className="section-kicker">JUNTOS SOMOS MAIS FORTES</span>
            <h2>
              Uma mão estendida
              <br />
              <em>pode mudar um dia.</em>
            </h2>
          </div>
          <Link
            to="/informacoes"
            className="button button-primary button-large"
          >
            Informações da ONG <ArrowUpRight size={19} />
          </Link>
        </div>
      </section>
    </main>
  );
}
