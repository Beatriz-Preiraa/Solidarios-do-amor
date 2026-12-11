
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ImagePlus, Save, Trash2, Megaphone } from "lucide-react";
import { api, assetUrl } from "../services/api.js";
import { compressPhoto } from "../data/galleryStore.js";

const blank = () => ({
  id: null,
  title: "",
  description: "",
  button_text: "",
  target_url: "",
  imageData: "",
  image: "",
  active: false,
  starts_at: "",
  ends_at: "",
  sort_order: 0,
});

function dateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export default function AdminBannersPage() {
  const [session, setSession] = useState(null);
  const [banners, setBanners] = useState([]);
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadBanners = async () => {
    const result = await api("/admin/banners");
    setBanners(result.banners || []);
  };

  useEffect(() => {
    let live = true;

    const load = async () => {
      try {
        const result = await api("/auth/me");

        if (!live) return;

        if (result.user.mustChangePassword) {
          navigate("/admin", { replace: true });
          return;
        }

        setSession(result);

        if (!["admin", "gestor"].includes(result.user.role)) return;

        const data = await api("/admin/banners");
        if (live) setBanners(data.banners || []);
      } catch (err) {
        if (!live) return;
        if (err.status === 401) navigate("/admin/login", { replace: true });
        else setError(err.message || "Não foi possível carregar os banners.");
      } finally {
        if (live) setLoading(false);
      }
    };

    load();

    return () => {
      live = false;
    };
  }, [navigate]);

  const update = (key, value) => {
    setDraft(old => ({ ...old, [key]: value }));
  };

  const upload = async file => {
    if (!file) return;

    try {
      setError("");
      const imageData = await compressPhoto(file);
      setDraft(old => ({ ...old, imageData }));
    } catch (err) {
      setError(err.message);
    }
  };

  const edit = banner => {
    setDraft({
      ...banner,
      imageData: "",
      starts_at: dateInput(banner.starts_at),
      ends_at: dateInput(banner.ends_at),
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setDraft(blank());
    setError("");
    setMessage("");
  };

  const save = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        title: draft.title,
        description: draft.description,
        button_text: draft.button_text,
        target_url: draft.target_url,
        active: draft.active,
        starts_at: draft.starts_at || null,
        ends_at: draft.ends_at || null,
        sort_order: Number(draft.sort_order || 0),
        ...(draft.imageData ? { imageData: draft.imageData } : {}),
      };

      if (!draft.id && !draft.imageData) {
        throw new Error("Selecione uma imagem para o banner.");
      }

      await api(
        draft.id ? `/admin/banners/${draft.id}` : "/admin/banners",
        {
          method: draft.id ? "PUT" : "POST",
          body: JSON.stringify(payload),
        },
        session.csrfToken,
      );

      reset();
      await loadBanners();
      setMessage("Banner salvo com sucesso.");
    } catch (err) {
      setError(err.message || "Não foi possível salvar o banner.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async banner => {
    if (!window.confirm(`Excluir o banner "${banner.title}"?`)) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await api(
        `/admin/banners/${banner.id}`,
        { method: "DELETE", body: "{}" },
        session.csrfToken,
      );

      if (draft.id === banner.id) reset();

      await loadBanners();
      setMessage("Banner excluído.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <main id="conteudo" className="info-main">
        <div className="page-container">Verificando acesso...</div>
      </main>
    );
  }

  if (!session || !["admin", "gestor"].includes(session.user.role)) {
    return (
      <main id="conteudo" className="info-main">
        <div className="page-container admin-photos-page">
          <Link to="/admin" className="back-link">
            <ArrowLeft size={18} /> Voltar ao painel
          </Link>
          <h1>Gerenciar <em>banners.</em></h1>
          <p role="alert" className="editor-error">
            {error || "Seu perfil não tem permissão para gerenciar banners."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main id="conteudo" className="info-main">
      <div className="page-container admin-photos-page">
        <Link to="/admin" className="back-link">
          <ArrowLeft size={18} /> Voltar ao painel
        </Link>

        <span className="section-kicker">ÁREA PROTEGIDA DA ONG</span>
        <h1>Gerenciar <em>banners.</em></h1>
        <p className="stories-intro">
          Cadastre divulgações, campanhas e avisos. Os banners ativos aparecem
          automaticamente no site durante o período configurado.
        </p>

        {error && <p role="alert" className="editor-error">{error}</p>}
        {message && <p role="status" className="editor-success">{message}</p>}

        <h2><ImagePlus size={20} /> {draft.id ? "Editar banner" : "Adicionar banner"}</h2>

        <form className="editor-card" onSubmit={save}>
          <div className="editor-thumb">
            {draft.imageData ? (
              <img src={draft.imageData} alt="Prévia do banner" />
            ) : draft.image ? (
              <img src={assetUrl(draft.image)} alt="Banner cadastrado" />
            ) : (
              <span>Selecione a imagem do banner</span>
            )}
          </div>

          <div className="editor-fields">
            <label>
              Imagem (JPG, PNG ou WebP)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={event => upload(event.target.files?.[0])}
              />
            </label>

            <label>
              Título
              <input
                value={draft.title}
                maxLength={120}
                onChange={event => update("title", event.target.value)}
                required
              />
            </label>

            <label>
              Descrição
              <textarea
                value={draft.description}
                maxLength={300}
                rows={3}
                onChange={event => update("description", event.target.value)}
                required
              />
            </label>

            <label>
              Texto do botão (opcional)
              <input
                value={draft.button_text || ""}
                maxLength={40}
                placeholder="Ex.: Saiba mais"
                onChange={event => update("button_text", event.target.value)}
              />
            </label>

            <label>
              Link de destino (opcional)
              <input
                type="text"
                value={draft.target_url || ""}
                maxLength={2048}
                placeholder="https://... ou /projetos"
                onChange={event => update("target_url", event.target.value)}
              />
            </label>

            <label>
              Data inicial (opcional)
              <input
                type="datetime-local"
                value={draft.starts_at || ""}
                onChange={event => update("starts_at", event.target.value)}
              />
            </label>

            <label>
              Data final (opcional)
              <input
                type="datetime-local"
                value={draft.ends_at || ""}
                onChange={event => update("ends_at", event.target.value)}
              />
            </label>

            <label>
              Ordem de exibição
              <input
                type="number"
                min="0"
                max="9999"
                value={draft.sort_order}
                onChange={event => update("sort_order", event.target.value)}
              />
            </label>

            <label className="editor-consent">
              <input
                type="checkbox"
                checked={!!draft.active}
                onChange={event => update("active", event.target.checked)}
              />
              Publicar este banner no site
            </label>

            <div className="editor-row-actions">
              <button
                type="submit"
                className="button button-primary"
                disabled={busy}
              >
                <Save size={16} />
                {busy ? "Salvando..." : "Salvar banner"}
              </button>

              {draft.id && (
                <button
                  type="button"
                  className="editor-delete"
                  disabled={busy}
                  onClick={reset}
                >
                  Cancelar edição
                </button>
              )}
            </div>
          </div>
        </form>

        <h2><Megaphone size={20} /> Banners cadastrados ({banners.length})</h2>

        {banners.length ? (
          <div className="editor-grid">
            {banners.map(banner => (
              <article className="editor-card" key={banner.id}>
                <div className="editor-thumb">
                  {banner.active ? (
                    <img src={assetUrl(banner.image)} alt={banner.title} />
                  ) : (
                    <span>Banner desativado</span>
                  )}
                </div>

                <div className="editor-fields">
                  <h3>{banner.title}</h3>
                  <p>{banner.description}</p>
                  <p>
                    Situação: <strong>{banner.active ? "Ativo" : "Inativo"}</strong>
                  </p>
                  {banner.button_text && <p>Botão: {banner.button_text}</p>}

                  <div className="editor-row-actions">
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={busy}
                      onClick={() => edit(banner)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="editor-delete"
                      disabled={busy}
                      onClick={() => remove(banner)}
                    >
                      <Trash2 size={16} /> Excluir
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p>Nenhum banner cadastrado.</p>
        )}
      </div>
    </main>
  );
}
