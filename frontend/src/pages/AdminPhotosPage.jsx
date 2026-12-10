import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ImagePlus, Save, Trash2 } from "lucide-react";
import { api, assetUrl } from "../services/api.js";
import { compressPhoto, GALLERY_EVENT } from "../data/galleryStore.js";
import { projetos } from "../data/siteContent.js";

const categories = [
  ...projetos.map((p) => ({ id: p.id, name: p.nome })),
  { id: "equipe", name: "Equipe e ações" },
];
const blank = () => ({
  id: null,
  project: "equipe",
  title: "",
  alt: "",
  imageData: "",
  approved: false,
  authorization_reference: "",
});

export default function AdminPhotosPage() {
  const [session, setSession] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [total, setTotal] = useState(0);
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const reload = async () => {
    const data = await api(`/admin/photos?page=${page}`);
    setPhotos(data.photos);
    setPages(data.pages || 1);
    setTotal(data.total || 0);
    window.dispatchEvent(new Event(GALLERY_EVENT));
  };
  useEffect(() => {
    let live = true;
    setLoading(true);
    setError("");
    const load = async () => {
      try {
        const result = await api("/auth/me");
        if (!live) return;
        if (result.user.mustChangePassword) {
          navigate("/admin", { replace: true });
          return;
        }
        // A sessão foi validada. Erros ao buscar fotos não devem levar ao login.
        setSession(result);
        if (!["admin", "gestor", "editor"].includes(result.user.role)) return;
        const data = await api(`/admin/photos?page=${page}`);
        if (live) {
          setPhotos(data.photos);
          setPages(data.pages || 1);
          setTotal(data.total || 0);
        }
      } catch (err) {
        if (!live) return;
        if (err.status === 401) navigate("/admin/login", { replace: true });
        else setError(err.message || "Não foi possível carregar as fotos.");
      } finally {
        if (live) setLoading(false);
      }
    };
    load();
    return () => {
      live = false;
    };
  }, [navigate, page]);

  const upload = async (id, file) => {
    if (!file) return;
    try {
      setError("");
      const imageData = await compressPhoto(file);
      if (id == null)
        setDraft((old) => ({
          ...old,
          imageData,
          approved: false,
          authorization_reference: "",
        }));
      else
        setPhotos((old) =>
          old.map((f) =>
            f.id === id
              ? {
                  ...f,
                  imageData,
                  approved: false,
                  authorization_reference: "",
                }
              : f,
          ),
        );
    } catch (err) {
      setError(err.message);
    }
  };
  const modify = (id, key, value) => {
    if (id == null) setDraft((old) => ({ ...old, [key]: value }));
    else
      setPhotos((old) =>
        old.map((f) => (f.id === id ? { ...f, [key]: value } : f)),
      );
  };
  const save = async (photo) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const payload = {
        project: photo.project,
        title: photo.title,
        alt: photo.alt,
        approved:
          ["admin", "gestor"].includes(session.user.role) && photo.approved,
        authorization_reference: photo.authorization_reference || "",
        ...(photo.imageData ? { imageData: photo.imageData } : {}),
      };
      await api(
        photo.id ? `/admin/photos/${photo.id}` : "/admin/photos",
        {
          method: photo.id ? "PUT" : "POST",
          body: JSON.stringify(payload),
        },
        session.csrfToken,
      );
      setDraft(blank());
      await reload();
      setMessage(
        photo.approved
          ? "Foto salva e publicada após a confirmação da equipe."
          : "Foto salva como privada. Ainda não aparece no site.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async (photo) => {
    if (!window.confirm(`Remover definitivamente a foto "${photo.title}"?`))
      return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(
        `/admin/photos/${photo.id}`,
        { method: "DELETE", body: "{}" },
        session.csrfToken,
      );
      await reload();
      setMessage("Foto excluída.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const form = (photo) => (
    <article className="editor-card" key={photo.id || "new"}>
      <div className="editor-thumb">
        {photo.imageData || photo.image ? (
          <img
            src={photo.imageData || assetUrl(photo.image)}
            alt={photo.alt || "Foto selecionada"}
          />
        ) : (
          <span>Selecione uma fotografia</span>
        )}
      </div>
      <div className="editor-fields">
        <label>
          Imagem (WebP, JPG ou PNG)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => upload(photo.id, e.target.files?.[0])}
          />
        </label>
        <label>
          Título
          <input
            value={photo.title}
            maxLength={85}
            onChange={(e) => modify(photo.id, "title", e.target.value)}
          />
        </label>
        <label>
          Descrição acessível
          <input
            value={photo.alt}
            maxLength={180}
            onChange={(e) => modify(photo.id, "alt", e.target.value)}
          />
        </label>
        <label>
          Projeto
          <select
            value={photo.project}
            onChange={(e) => modify(photo.id, "project", e.target.value)}
          >
            {categories.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Referência de autorização (protocolo/documento interno)
          <input
            maxLength={250}
            value={photo.authorization_reference || ""}
            onChange={(e) =>
              modify(photo.id, "authorization_reference", e.target.value)
            }
            placeholder="Ex.: autorização arquivada sob código interno"
          />
        </label>
        <label className="editor-consent">
          <input
            type="checkbox"
            checked={photo.approved}
            disabled={!["admin", "gestor"].includes(session.user.role)}
            onChange={(e) => modify(photo.id, "approved", e.target.checked)}
          />
          Publicar: a ONG confirmou autorização de uso de imagem (aprovação
          exclusiva de administrador ou gestor).
        </label>
        <div className="editor-row-actions">
          <button
            type="button"
            className="button button-primary"
            disabled={busy}
            onClick={() => save(photo)}
          >
            <Save size={16} /> {busy ? "Salvando..." : "Salvar foto"}
          </button>
          {photo.id && (
            <button
              type="button"
              disabled={busy}
              className="editor-delete"
              onClick={() => remove(photo)}
            >
              <Trash2 size={16} /> Excluir
            </button>
          )}
        </div>
      </div>
    </article>
  );

  if (loading)
    return (
      <main id="conteudo" className="info-main">
        <div className="page-container">Verificando acesso...</div>
      </main>
    );
  if (!session || !["admin", "gestor", "editor"].includes(session.user.role)) {
    return (
      <main id="conteudo" className="info-main">
        <div className="page-container admin-photos-page">
          <Link to="/admin" className="back-link">
            <ArrowLeft size={18} /> Voltar ao painel
          </Link>
          <h1>
            Gerenciar <em>fotos.</em>
          </h1>
          <p role="alert" className="editor-error">
            {error || "Seu perfil não tem permissão para gerenciar fotos."}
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
        <h1>
          Gerenciar <em>fotos.</em>
        </h1>
        <p className="stories-intro">
          As alterações são registradas no PostgreSQL e os arquivos são
          armazenados no Supabase Storage. Fotos sem aprovação ficam privadas.
        </p>
        <div className="editor-warning">
          A confirmação de autorização é responsabilidade da ONG. Não publique
          fotos de pessoas sem autorização apropriada. Faça backup de{" "}
          <code>backend/uploads/</code> e do banco.
        </div>
        {error && (
          <p role="alert" className="editor-error">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="editor-success">
            {message}
          </p>
        )}
        <h2>
          <ImagePlus size={20} /> Adicionar foto
        </h2>
        <div className="editor-grid">{form(draft)}</div>
        <h2>Fotos cadastradas ({total})</h2>
        <nav aria-label="Paginação de fotografias" className="crm-pagination">
          <span>
            Página {page} de {pages}
          </span>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((v) => v - 1)}
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((v) => v + 1)}
          >
            Próxima
          </button>
        </nav>
        {photos.length ? (
          <div className="editor-grid">{photos.map(form)}</div>
        ) : (
          <p>Nenhuma fotografia cadastrada no banco.</p>
        )}
      </div>
    </main>
  );
}
