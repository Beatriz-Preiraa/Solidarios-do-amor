import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, ShieldCheck, Images, Ticket, Megaphone } from "lucide-react";
import { api } from "../services/api.js";
import AdminWhatsAppShortcut from "../components/AdminWhatsAppShortcut.jsx";

export default function AdminDashboardPage() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    api("/auth/me")
      .then(setSession)
      .catch(() => navigate("/admin/login", { replace: true }))
      .finally(() => setLoading(false));
  }, [navigate]);
  const logout = async () => {
    try {
      await api(
        "/auth/logout",
        { method: "POST", body: "{}" },
        session?.csrfToken,
      );
    } catch {
      /* uma sessão expirada já é inválida */
    }
    navigate("/admin/login", { replace: true });
  };
  const changePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const result = await api(
        "/auth/change-password",
        {
          method: "POST",
          body: JSON.stringify({ currentPassword, newPassword }),
        },
        session.csrfToken,
      );
      setMessage(result.message);
      setCurrentPassword("");
      setNewPassword("");
      setTimeout(() => navigate("/admin/login", { replace: true }), 1200);
    } catch (err) {
      setMessage(err.message);
    }
  };
  if (loading)
    return (
      <main id="conteudo" className="info-main">
        <div className="page-container">
          <p>Verificando seu acesso...</p>
        </div>
      </main>
    );
  if (!session) return null;
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container admin-home">
        <div className="admin-home-heading">
          <div>
            <span className="section-kicker">ÁREA PRIVADA DA ONG</span>
            <h1>
              Olá, <em>{session.user.name}.</em>
            </h1>
            <p>Perfil: {session.user.role}</p>
          </div>
          <button
            type="button"
            className="button button-primary"
            onClick={logout}
          >
            <LogOut size={18} /> Sair
          </button>
        </div>
        {session.user.mustChangePassword ? (
          <div className="auth-card">
            <ShieldCheck size={30} />
            <h2>Troque sua senha inicial</h2>
            <p>
              Para proteger o painel, é obrigatório definir uma nova senha antes
              de continuar.
            </p>
            <form onSubmit={changePassword}>
              <label>
                Senha inicial
                <input
                  type="password"
                  value={currentPassword}
                  autoComplete="current-password"
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </label>
              <label>
                Nova senha
                <input
                  type="password"
                  value={newPassword}
                  autoComplete="new-password"
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </label>
              <small>
                Use 12 caracteres ou mais, incluindo maiúscula, minúscula,
                número e símbolo.
              </small>
              {message && <p role="status">{message}</p>}
              <button type="submit" className="button button-primary">
                Atualizar senha
              </button>
            </form>
          </div>
        ) : (
          <div className="admin-home-block">
            <h2>Gerenciamento do site</h2>
            <p>
              Seu acesso foi verificado pela API. As alterações usam PostgreSQL
              no Supabase e rotas protegidas por perfil e token CSRF.
            </p>
            <AdminWhatsAppShortcut />
            <div className="admin-links">
              {[
                "admin",
                "gestor",
                "financeiro",
                "estoque",
                "voluntariado",
              ].includes(session.user.role) && (
                <Link className="button button-primary" to="/admin/crm/resumo">
                  Abrir CRM integrado
                </Link>
              )}
              {["admin", "editor"].includes(session.user.role) && (
                <>
                  <Link className="button button-primary" to="/admin/projetos">
                    Projetos
                  </Link>
                  <Link className="button button-primary" to="/admin/conteudo">
                    Conteúdo
                  </Link>
                </>
              )}
              {session.user.role === "admin" && (
                <Link className="button button-primary" to="/admin/usuarios">
                  Usuários
                </Link>
              )}
              {["admin", "editor"].includes(session.user.role) && (
                <Link className="button button-primary" to="/admin/fotos">
                  <Images size={18} /> Gerenciar fotos
                </Link>
              )}
              {["admin", "gestor"].includes(session.user.role) && (
                <>
                  <Link className="button button-primary" to="/admin/rifa">
                    <Ticket size={18} /> Configurar rifa
                  </Link>
                  <Link className="button button-primary" to="/admin/banners">
                    <Megaphone size={18} /> Gerenciar banners
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
