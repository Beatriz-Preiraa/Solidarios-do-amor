// Conteúdo institucional baseado na apresentação Solidários do Amor (2026).
// Fotos extraídas do material fornecido para prévia interna do site.
// Confirmar autorizações de uso de imagem ANTES da publicação, especialmente de menores.
import logo from "../assets/ong/logo.png";
import cesta from "../assets/ong/cesta.webp";
import lanche from "../assets/ong/lanche.webp";
import gestacao from "../assets/ong/gestacao.webp";
import natal from "../assets/ong/natal.webp";
import idosos from "../assets/ong/idosos.webp";
import acaoCesta from "../assets/ong/acao_cesta.webp";
import acaoLanche from "../assets/ong/acao_lanche.webp";
import acaoGestacao from "../assets/ong/acao_gestacao.webp";
import acaoIdosos from "../assets/ong/acao_idosos.webp";
import equipe from "../assets/ong/equipe.webp";
import acolhimento from "../assets/ong/acolhimento.webp";
import fotoNova1 from "../assets/ong/novas-fotos/entrega-mantimentos-familias.webp";
import fotoNova2 from "../assets/ong/novas-fotos/entrega-comunidade.webp";
import fotoNova3 from "../assets/ong/novas-fotos/entrega-visita.webp";
import fotoNova4 from "../assets/ong/novas-fotos/equipe-apoio.webp";
import fotoNova5 from "../assets/ong/novas-fotos/entrega-voluntarios.webp";

import { institutionalPhotosApproved } from "./publicMedia.js";

export const ong = {
  nome: "Solidários do Amor",
  fundacao: "Abril de 2020",
  cidade: "Taboão da Serra – SP",
  cnpj: null, // Confirmar cadastro oficial com a ONG antes de divulgar
  slogan: "Transformando solidariedade em cuidado real",
  logo,
};

export const instagramUrl = "https://www.instagram.com/solidarios_doamor/";

export const photos = {
  // Fotos da ONG somente na prévia local ou após autorização confirmada.
  hero: institutionalPhotosApproved ? equipe : logo,
  equipe: institutionalPhotosApproved ? equipe : logo,
};

export const navItems = [
  { to: "/", label: "Início" },
  { to: "/sobre", label: "Sobre nós" },
  { to: "/projetos", label: "Projetos" },
  { to: "/rifa-online", label: "Rifa online" },
  { to: "/informacoes", label: "Informações" },
  { to: "/fotos", label: "Fotos" },
  { to: "/voluntariado", label: "Seja voluntário" },
  { to: "/contato", label: "Contato" },
];

export const projetos = [
  {
    id: "cesta",
    nome: "Cesta Básica Solidária",
    tipo: "Ação permanente",
    resumo: "Alimento que sustenta famílias inteiras.",
    descricao:
      "Voluntários se organizam para arrecadar, montar e entregar cestas com mantimentos a famílias que enfrentam insegurança alimentar.",
    imagem: cesta,
    foto: acaoCesta,
  },
  {
    id: "lanche",
    nome: "Lanche Solidário",
    tipo: "Ação permanente",
    resumo: "Alimento e acolhimento para pessoas nas ruas.",
    descricao:
      "Entrega de lanches e momentos de escuta e acolhimento para pessoas em situação de vulnerabilidade.",
    imagem: lanche,
    foto: acaoLanche,
  },
  {
    id: "gestacao",
    nome: "Gestação Solidária",
    tipo: "Ação permanente",
    resumo: "Cuidado e enxoval para mães e bebês.",
    descricao:
      "Acolhimento de gestantes com enxovais, itens de higiene e apoio na chegada de seus bebês.",
    imagem: gestacao,
    foto: acaoGestacao,
  },
  {
    id: "natal",
    nome: "Natal Solidário",
    tipo: "Ação sazonal",
    resumo: "Carinho e presentes no fim do ano.",
    descricao:
      "Mobilização de voluntários para proporcionar uma celebração de Natal com presentes e acolhimento.",
    imagem: natal,
    foto: natal,
  },
  {
    id: "idosos",
    nome: "Visita ao Lar de Idosos",
    tipo: "Ação permanente",
    resumo: "Carinho, escuta e companhia para idosos.",
    descricao:
      "Visitas com conversas, lanches, bolo, música e momentos de convivência com moradores de lares de idosos.",
    imagem: idosos,
    foto: acaoIdosos,
  },
];

// Galeria original para prévia local. Na publicação, a API mantém o controle de autorização.
// Fotografias originais da ONG; usar em produção somente com autorização.
export const fotosEnviadas = [
  {
    id: "nova-1",
    projeto: "cesta",
    imagem: fotoNova1,
    titulo: "Ação de entrega de mantimentos",
    alt: "Voluntária com colete verde entregando mantimentos a um grupo ao ar livre",
    origem: "Fotos enviadas pela ONG",
    revisada: false,
  },
  {
    id: "nova-2",
    projeto: "cesta",
    imagem: fotoNova2,
    titulo: "Distribuição de alimentos",
    alt: "Voluntária entregando uma sacola com alimentos em uma ação comunitária",
    origem: "Fotos enviadas pela ONG",
    revisada: false,
  },
  {
    id: "nova-3",
    projeto: "cesta",
    imagem: fotoNova3,
    titulo: "Cuidado e solidariedade",
    alt: "Voluntária de colete verde entregando itens a uma senhora",
    origem: "Fotos enviadas pela ONG",
    revisada: false,
  },
  {
    id: "nova-4",
    projeto: "cesta",
    imagem: fotoNova4,
    titulo: "Apoio às famílias",
    alt: "Grupo reunido em ação solidária com uma cesta de alimentos",
    origem: "Fotos enviadas pela ONG",
    revisada: false,
  },
  {
    id: "nova-5",
    projeto: "cesta",
    imagem: fotoNova5,
    titulo: "Voluntários em ação",
    alt: "Homem com cesta de alimentos ao lado de voluntário usando colete verde",
    origem: "Fotos enviadas pela ONG",
    revisada: false,
  },
];

export const galeria = [
  ...fotosEnviadas,
  {
    id: 1,
    projeto: "cesta",
    imagem: cesta,
    titulo: "Entrega de cesta básica",
    alt: "Voluntários entregando uma cesta de mantimentos",
  },
  {
    id: 2,
    projeto: "cesta",
    imagem: acaoCesta,
    titulo: "Solidariedade em ação",
    alt: "Entrega de mantimentos registrada pela organização",
  },
  {
    id: 3,
    projeto: "lanche",
    imagem: lanche,
    titulo: "Lanche Solidário",
    alt: "Pessoa participante de ação de distribuição de alimentos",
  },
  {
    id: 4,
    projeto: "gestacao",
    imagem: gestacao,
    titulo: "Apoio às gestantes",
    alt: "Mulheres participando da entrega de itens para bebês",
  },
  {
    id: 5,
    projeto: "gestacao",
    imagem: acaoGestacao,
    titulo: "Gestação Solidária",
    alt: "Entrega de itens de higiene e enxoval",
  },
  {
    id: 6,
    projeto: "idosos",
    imagem: idosos,
    titulo: "Visitas e convivência",
    alt: "Encontro de voluntários em instituição de idosos",
  },
  {
    id: 7,
    projeto: "idosos",
    imagem: acaoIdosos,
    titulo: "Atenção e cuidado",
    alt: "Participantes em ação de visita social",
  },
  {
    id: 8,
    projeto: "equipe",
    imagem: equipe,
    titulo: "Voluntariado em ação",
    alt: "Grupo de voluntários reunidos em ação social",
  },
  {
    id: 9,
    projeto: "equipe",
    imagem: acolhimento,
    titulo: "Presença e acolhimento",
    alt: "Registro de ação de acolhimento comunitário",
  },
];
