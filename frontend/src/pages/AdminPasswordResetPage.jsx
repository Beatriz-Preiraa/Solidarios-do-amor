import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { KeyRound, Mail } from "lucide-react";
import { api } from "../services/api.js";

export default function AdminPasswordResetPage({ mode }) {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const reset = mode === "reset";
  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (reset && password !== repeat) {
      setError("As senhas não coincidem.");
      return;
    }
    setSending(true);
    try {
      const result = await api(
        reset ? "/auth/reset-password" : "/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify(
            reset ? { token, newPassword: password } : { email },
          ),
        },
      );
      setNotice(result.message);
      setPassword("");
      setRepeat("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container auth-page">
        <Link to="/admin/login" className="back-link">
          Voltar ao login
        </Link>
        <div className="auth-card">
          {reset ? <KeyRound size={34} /> : <Mail size={34} />}
          <span className="section-kicker">ÁREA PRIVADA DA ONG</span>
          <h1>
            {reset ? (
              <>
                Definir nova <em>senha.</em>
              </>
            ) : (
              <>
                Recuperar minha <em>senha.</em>
              </>
            )}
          </h1>
          <p>
            {reset
              ? "Crie uma nova senha para entrar no painel."
              : "Se houver uma conta ativa para este e-mail, você receberá instruções."}
          </p>
          {reset && !/^[0-9a-f]{64}$/.test(token) ? (
            <p role="alert" className="editor-error">
              Este link é inválido. Solicite um novo.
            </p>
          ) : (
            <form onSubmit={submit}>
              {reset ? (
                <>
                  <label>
                    Nova senha
                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </label>
                  <label>
                    Confirmar nova senha
                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      required
                      value={repeat}
                      onChange={(e) => setRepeat(e.target.value)}
                    />
                  </label>
                  <p className="auth-help">
                    Mínimo de 12 caracteres, incluindo maiúscula, minúscula,
                    número e símbolo.
                  </p>
                </>
              ) : (
                <label>
                  E-mail da conta
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
              )}
              {error && (
                <p role="alert" className="editor-error">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="editor-success">
                  {notice}
                </p>
              )}
              <button
                className="button button-primary"
                disabled={sending}
                type="submit"
              >
                {sending
                  ? "Enviando..."
                  : reset
                    ? "Redefinir senha"
                    : "Solicitar recuperação"}
              </button>
            </form>
          )}
          <Link to="/admin/login" className="auth-forgot">
            Voltar ao painel
          </Link>
        </div>
      </div>
    </main>
  );
}
