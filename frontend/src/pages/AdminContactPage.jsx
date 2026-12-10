import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import { api } from "../services/api.js";

export default function AdminContactPage() {
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [csrf, setCsrf] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    let live = true;
    api("/auth/me")
      .then((result) => {
        if (live) setCsrf(result.csrfToken);
        if (result.user.mustChangePassword) {
          navigate("/admin", { replace: true });
          return null;
        }
        if (!["admin", "gestor"].includes(result.user.role)) {
          navigate("/admin", { replace: true });
          return null;
        }
        return api(`/admin/contact-messages?page=${page}`);
      })
      .then((result) => {
        if (live && result) {
          setMessages(result.messages);
          setPages(result.pages || 1);
          setTotal(result.total || 0);
        }
      })
      .catch((err) => {
        if (live) {
          if (/sessão|login/i.test(err.message))
            navigate("/admin/login", { replace: true });
          else setError(err.message);
        }
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [navigate, page]);
  async function setStatus(id, status) {
    try {
      await api(
        `/admin/contact-messages/${id}`,
        { method: "PATCH", body: JSON.stringify({ status }) },
        csrf,
      );
      setMessages((list) =>
        list.map((m) => (m.id === id ? { ...m, status } : m)),
      );
      setNotice("Situação salva.");
    } catch (err) {
      setError(err.message);
    }
  }
  async function anonymize(id) {
    if (
      !window.confirm(
        "Anonimizar definitivamente os dados pessoais desta mensagem?",
      )
    )
      return;
    try {
      await api(
        `/admin/contact-messages/${id}/anonymize`,
        { method: "POST", body: JSON.stringify({ confirmed: true }) },
        csrf,
      );
      setMessages((old) =>
        old.map((m) =>
          m.id === id
            ? {
                ...m,
                name: "Contato anonimizado",
                email: "",
                subject: "Informação anonimizada",
                message: "Conteúdo removido por solicitação do titular.",
              }
            : m,
        ),
      );
      setNotice("Mensagem anonimizada.");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container contact-admin-page">
        <Link to="/admin" className="back-link">
          <ArrowLeft size={18} /> Voltar ao painel
        </Link>
        <span className="section-kicker">ACESSO RESTRITO · ONG</span>
        <h1>
          <Mail size={29} /> Mensagens de <em>contato.</em>
        </h1>
        <p className="stories-intro">
          Mensagens recebidas pelo formulário, caso esteja autorizado e
          habilitado. Não compartilhe dados dos visitantes fora dos canais
          institucionais.
        </p>
        {notice && <p role="status">{notice}</p>}
        {loading && <p>Carregando mensagens...</p>}
        {error && (
          <p role="alert" className="editor-error">
            {error}
          </p>
        )}
        {!loading && !error && !messages.length && (
          <p className="gallery-empty">Nenhuma mensagem cadastrada.</p>
        )}
        <div className="admin-message-list">
          {messages.map((item) => (
            <article className="admin-message-card" key={item.id}>
              <div className="admin-message-top">
                <strong>{item.subject}</strong>
                <time dateTime={item.created_at}>
                  {new Date(item.created_at).toLocaleString("pt-BR")}
                </time>
              </div>
              <p>
                <strong>Remetente:</strong> {item.name} ·{" "}
                <a href={`mailto:${item.email}`}>{item.email}</a>
              </p>
              <p className="admin-message-text">{item.message}</p>
              <label>
                Situação{" "}
                <select
                  value={item.status}
                  onChange={(e) => setStatus(item.id, e.target.value)}
                >
                  <option value="novo">Novo</option>
                  <option value="lido">Lido</option>
                  <option value="respondido">Respondido</option>
                </select>
              </label>
              <button type="button" onClick={() => anonymize(item.id)}>
                Anonimizar dados
              </button>
            </article>
          ))}
        </div>
        <nav aria-label="Paginação de mensagens" className="crm-pagination">
          <span>
            Página {page} de {pages} · {total} mensagens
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
      </div>
    </main>
  );
}
