import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  HeartHandshake,
  Instagram,
} from "lucide-react";

import { instagramUrl } from "../data/siteContent.js";

// Estas páginas são provisórias: não apresentam fatos não confirmados da ONG.
const pages = {
  sobre: {
    eyebrow: "CONHEÇA A ORGANIZAÇÃO",
    title: "Sobre a Solidários do Amor",
    text: "Estamos preparando esta página com a história, a missão, a visão e os valores oficiais da ONG. O conteúdo será incluído somente após confirmação da organização.",
    status: "Informações institucionais em validação",
  },
  projetos: {
    eyebrow: "O QUE NOS MOVE",
    title: "Projetos e iniciativas",
    text: "Esta página reunirá os projetos e campanhas reais da Solidários do Amor. Ainda não há projetos publicados ou validados para exibição.",
    status: "Projetos em atualização",
  },
  voluntariado: {
    eyebrow: "CADA PESSOA FAZ A DIFERENÇA",
    title: "Seja voluntário",
    text: "Estamos preparando o cadastro de voluntários. Ele ficará disponível quando o sistema estiver conectado ao banco de dados e às políticas de privacidade da ONG.",
    status: "Cadastro em breve",
  },
  contato: {
    eyebrow: "ESTAMOS MAIS PERTO",
    title: "Entre em contato",
    text: "Você já pode acessar o perfil do Instagram informado para a Solidários do Amor. E-mail, telefone, WhatsApp e endereço institucional serão divulgados após validação pela organização. Nenhum formulário de dados pessoais está ativo nesta versão.",
    status: "Canais oficiais em atualização",
  },
  doar: {
    eyebrow: "GENEROSIDADE EM MOVIMENTO",
    title: "Doações em breve",
    text: "O sistema de doações ainda não está habilitado. Estamos definindo uma solução Pix segura e, de preferência, sem custo de recebimento para a ONG. Não realize pagamentos a partir deste protótipo.",
    status: "Nenhuma doação é processada nesta versão",
  },
  privacidade: {
    eyebrow: "PRIVACIDADE E CUIDADO",
    title: "Informações sobre privacidade",
    text: "Quando o formulário de contato estiver autorizado, nome, e-mail, assunto e mensagem serão utilizados para responder ao contato e guardados em banco de dados sob acesso administrativo restrito. O período de retenção, os direitos dos titulares e o canal para solicitações ainda precisam de validação jurídica e institucional. Enquanto isso, o formulário permanece desabilitado por padrão.",
    status:
      "Formulários pessoais desativados até aprovação da política oficial",
  },
  termos: {
    eyebrow: "INFORMAÇÕES LEGAIS",
    title: "Termos de uso em preparação",
    text: "O site disponibiliza conteúdo institucional. Fotos e textos dependem de autorização de uso; não é permitido copiar informações ou imagens sem permissão. Doações e rifas não são processadas nesta página enquanto não houver homologação. Este aviso é provisório e precisa de revisão institucional e jurídica antes da publicação.",
    status: "Documento oficial ainda sujeito à validação pela ONG",
  },
};

export default function InformationPage({ page }) {
  const content = pages[page];
  return (
    <main id="conteudo" className="info-main">
      <div className="page-container info-wrap">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Voltar ao início
        </Link>
        <div className="info-card">
          <div className="info-icon">
            <HeartHandshake size={33} />
          </div>
          <span className="section-kicker">{content.eyebrow}</span>
          <h1>{content.title}</h1>
          <p>{content.text}</p>
          <div className="info-status">
            <Clock3 size={18} />
            {content.status}
          </div>
          {(page === "contato" || page === "voluntariado") && (
            <a
              className="button button-primary"
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={18} /> Abrir Instagram da ONG
            </a>
          )}
          <Link className="info-home-link" to="/">
            Ir para a página inicial <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}
