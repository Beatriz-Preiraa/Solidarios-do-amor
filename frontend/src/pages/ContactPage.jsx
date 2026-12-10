import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Instagram,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { instagramUrl } from "../data/siteContent.js";
import { api } from "../services/api.js";

const empty = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
  privacyAcknowledged: false,
};
export default function ContactPage() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState(empty);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    api("/public/capabilities")
      .then((data) => {
        if (mounted) setEnabled(Boolean(data.contactEnabled));
      })
      .catch(() => {
        if (mounted) setEnabled(false);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);
  const change = (field, value) =>
    setValues((old) => ({ ...old, [field]: value }));
  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus("");
    setError("");
    try {
      const result = await api("/public/contact", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setStatus(result.message);
      setValues(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container info-wrap">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Voltar ao início
        </Link>
        <div className="info-card contact-card">
          <div className="info-icon">
            <Mail size={31} />
          </div>
          <span className="section-kicker">FALE COM A SOLIDÁRIOS DO AMOR</span>
          <h1>
            Entre em <em>contato.</em>
          </h1>
          <p>
            Quer conhecer as ações, conversar sobre parcerias ou ajudar? Você
            pode acompanhar a organização pelo Instagram. O formulário ficará
            disponível quando o aviso de privacidade for aprovado pela ONG.
          </p>
          <a
            className="button button-primary"
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Instagram size={17} /> Instagram da ONG <ArrowUpRight size={17} />
          </a>
          {loading && (
            <p role="status">Verificando disponibilidade do formulário...</p>
          )}
          {!loading && !enabled && (
            <div className="contact-note" role="status">
              <ShieldCheck size={19} /> Formulário de contato em preparação.
              Nenhuma mensagem é coletada por esta página no momento.
            </div>
          )}
          {!loading && enabled && (
            <form className="contact-form" onSubmit={submit}>
              <h2>Enviar mensagem</h2>
              <p>
                Use apenas seus dados de contato. Não informe documentos, dados
                bancários ou informações pessoais de terceiros.
              </p>
              <div className="contact-fields">
                <label>
                  Nome{" "}
                  <input
                    required
                    minLength={2}
                    maxLength={150}
                    autoComplete="name"
                    value={values.name}
                    onChange={(e) => change("name", e.target.value)}
                  />
                </label>
                <label>
                  E-mail{" "}
                  <input
                    type="email"
                    required
                    maxLength={190}
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => change("email", e.target.value)}
                  />
                </label>
              </div>
              <label>
                Assunto{" "}
                <input
                  required
                  minLength={3}
                  maxLength={190}
                  value={values.subject}
                  onChange={(e) => change("subject", e.target.value)}
                />
              </label>
              <label>
                Mensagem{" "}
                <textarea
                  required
                  minLength={15}
                  maxLength={3000}
                  rows={6}
                  value={values.message}
                  onChange={(e) => change("message", e.target.value)}
                />
              </label>
              <label className="visually-hidden" aria-hidden="true">
                Website{" "}
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => change("website", e.target.value)}
                />
              </label>
              <label className="contact-consent">
                <input
                  type="checkbox"
                  required
                  checked={values.privacyAcknowledged}
                  onChange={(e) =>
                    change("privacyAcknowledged", e.target.checked)
                  }
                />
                <span>
                  Li o{" "}
                  <Link to="/politica-de-privacidade">
                    aviso de privacidade
                  </Link>{" "}
                  e entendo que meus dados serão usados para responder a este
                  contato.
                </span>
              </label>
              {error && (
                <p role="alert" className="editor-error">
                  {error}
                </p>
              )}
              {status && (
                <p role="status" className="editor-success">
                  {status}
                </p>
              )}
              <button
                className="button button-primary"
                type="submit"
                disabled={sending}
              >
                {sending ? "Enviando..." : "Enviar mensagem"}{" "}
                <ArrowUpRight size={17} />
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
