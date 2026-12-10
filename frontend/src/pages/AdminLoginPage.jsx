import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, ShieldCheck } from "lucide-react";
import { api } from "../services/api.js";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const login = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container auth-page">
        <Link to="/" className="back-link">
          Voltar ao site
        </Link>
        <div className="auth-card">
          <ShieldCheck size={34} />
          <span className="section-kicker">ACESSO DA EQUIPE</span>
          <h1>
            Painel <em>administrativo.</em>
          </h1>
          <p>Acesso exclusivo aos responsáveis autorizados da ONG.</p>
          <form onSubmit={login}>
            <label>
              E-mail institucional
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Senha
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && (
              <p role="alert" className="editor-error">
                {error}
              </p>
            )}
            <button
              className="button button-primary"
              disabled={loading}
              type="submit"
            >
              <LogIn size={17} />
              {loading ? "Entrando..." : "Entrar no painel"}
            </button>
          </form>
          <Link to="/admin/esqueci-senha" className="auth-forgot">
            Esqueci minha senha
          </Link>
        </div>
      </div>
    </main>
  );
}
