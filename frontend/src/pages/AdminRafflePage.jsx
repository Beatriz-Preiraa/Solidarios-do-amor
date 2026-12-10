import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { api } from "../services/api.js";

export default function AdminRafflePage() {
  const [session, setSession] = useState(null);
  const [state, setState] = useState({
    url: "",
    enabled: false,
    confirmed: false,
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    let live = true;
    api("/auth/me")
      .then(async (result) => {
        if (
          result.user.mustChangePassword ||
          !["admin", "gestor"].includes(result.user.role)
        ) {
          navigate("/admin", { replace: true });
          return;
        }
        const data = await api("/admin/raffle");
        if (live) {
          setSession(result);
          setState(data);
        }
      })
      .catch(() => navigate("/admin/login", { replace: true }))
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [navigate]);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const data = await api(
        "/admin/raffle",
        { method: "PUT", body: JSON.stringify(state) },
        session.csrfToken,
      );
      setState(data);
      setSuccess(
        data.enabled
          ? "Link externo ativado no site."
          : "Rifa desativada no site.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  if (loading)
    return (
      <main id="conteudo" className="info-main">
        <div className="page-container">Verificando acesso...</div>
      </main>
    );
  if (!session) return null;
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container admin-home">
        <Link to="/admin" className="back-link">
          <ArrowLeft size={18} /> Voltar ao painel
        </Link>
        <div className="auth-card">
          <span className="section-kicker">CONFIGURAÇÃO RESTRITA</span>
          <h1>
            Rifa <em>online.</em>
          </h1>
          <p>
            O site apenas exibirá um link externo depois da autorização
            confirmada pela ONG. Nenhum sorteio, pagamento ou compra acontece
            dentro deste site.
          </p>
          <form onSubmit={save}>
            <label>
              Link externo seguro (HTTPS)
              <input
                type="url"
                placeholder="https://..."
                value={state.url}
                onChange={(e) =>
                  setState((s) => ({
                    ...s,
                    url: e.target.value,
                    confirmed: false,
                    enabled: false,
                  }))
                }
              />
            </label>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={state.confirmed}
                onChange={(e) =>
                  setState((s) => ({
                    ...s,
                    confirmed: e.target.checked,
                    enabled: e.target.checked ? s.enabled : false,
                  }))
                }
              />
              Confirmo que a ONG verificou as exigências legais, a autorização e
              o regulamento desta ação.
            </label>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={state.enabled}
                onChange={(e) =>
                  setState((s) => ({ ...s, enabled: e.target.checked }))
                }
              />
              Mostrar o link externo na página pública
            </label>
            {error && (
              <p role="alert" className="editor-error">
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="editor-success">
                {success}
              </p>
            )}
            <button
              className="button button-primary"
              disabled={busy}
              type="submit"
            >
              <Save size={17} /> {busy ? "Salvando..." : "Salvar configuração"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
