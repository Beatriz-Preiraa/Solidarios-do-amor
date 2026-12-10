import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { api } from "../services/api.js";

const empty = {
  name: "",
  email: "",
  phone: "",
  availability: "",
  website: "",
  privacyAcknowledged: false,
};
export default function VolunteerSignupPage() {
  const [capability, setCapability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState(empty);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let mounted = true;
    api("/public/capabilities")
      .then((data) => {
        if (mounted) setCapability(data);
      })
      .catch(() => {
        if (mounted) setCapability({ volunteerEnabled: false });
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
    setMessage("");
    setError("");
    try {
      const result = await api("/public/volunteers", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setMessage(result.message);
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
            <HeartHandshake size={32} />
          </div>
          <span className="section-kicker">CADA PESSOA FAZ A DIFERENÇA</span>
          <h1>
            Seja <em>voluntário.</em>
          </h1>
          <p>
            Quer fazer parte das ações da Solidários do Amor? Preencha seus
            dados e conte um pouco sobre sua disponibilidade. Sua inscrição será
            analisada pela equipe da ONG; o envio não significa aprovação
            automática.
          </p>
          {loading && (
            <p role="status">Verificando disponibilidade do cadastro...</p>
          )}
          {!loading && !capability?.volunteerEnabled && (
            <div className="contact-note" role="status">
              <ShieldCheck size={19} /> O formulário está preparado, mas só será
              aberto depois que a ONG aprovar e publicar seu aviso de
              privacidade e configurar o canal responsável por solicitações de
              dados pessoais.
            </div>
          )}
          {!loading && capability?.volunteerEnabled && (
            <form className="contact-form" onSubmit={submit}>
              <h2>Quero ser voluntário</h2>
              <p>
                Informe somente dados necessários para a equipe entrar em
                contato. Não envie documentos nem informações pessoais
                sensíveis.
              </p>
              <div className="contact-fields">
                <label>
                  Nome completo{" "}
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
                <label>
                  Telefone (opcional){" "}
                  <input
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(e) => change("phone", e.target.value)}
                  />
                </label>
                <label>
                  Disponibilidade (opcional){" "}
                  <input
                    maxLength={250}
                    placeholder="Ex.: sábados pela manhã"
                    value={values.availability}
                    onChange={(e) => change("availability", e.target.value)}
                  />
                </label>
              </div>
              <label className="visually-hidden" aria-hidden="true">
                Website{" "}
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => change("website", e.target.value)}
                />
              </label>
              <div className="contact-note">
                <ShieldCheck size={19} />
                <span>
                  Controlador: {capability.privacy.controller}. Dúvidas ou
                  solicitações sobre seus dados: {capability.privacy.contact}.
                  Aviso de privacidade: versão {capability.privacy.version}.
                  Consulte também nossa{" "}
                  <Link to="/politica-de-privacidade">
                    página de privacidade
                  </Link>
                  .
                </span>
              </div>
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
                  Li o aviso de privacidade e autorizo o uso dos dados enviados
                  para avaliação da minha inscrição e contato sobre
                  oportunidades de voluntariado.
                </span>
              </label>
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
              <button
                className="button button-primary"
                type="submit"
                disabled={sending}
              >
                {sending ? "Enviando inscrição..." : "Enviar inscrição"}{" "}
                <ArrowUpRight size={17} />
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
