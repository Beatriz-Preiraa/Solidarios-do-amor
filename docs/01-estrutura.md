# 01 — Estrutura do projeto e decisão de ORM

## 1. Estrutura do monorepo

```text
Projeto_Solidarios_do_Amor/       # pasta que você já usa no VS Code
├── .gitignore                    # nunca enviar segredos e dependências
├── .env.example                  # variáveis gerais fictícias
├── README.md                     # início e instruções de trabalho
├── frontend/
│   ├── .env.example              # apenas variáveis públicas VITE_*
│   └── src/
│       ├── assets/               # imagens/ícones autorizados
│       ├── components/           # botões, cartões e formulários
│       ├── pages/                # páginas públicas e administrativas
│       ├── services/             # chamadas à API
│       └── styles/               # estilos da interface
├── backend/
│   ├── .env.example              # variáveis de servidor, somente exemplos
│   ├── uploads/.gitkeep          # pasta, não os arquivos enviados
│   ├── tests/                    # testes automatizados (etapas futuras)
│   └── src/
│       ├── config/               # MySQL, autenticação e e-mail
│       ├── middlewares/          # verificações de acesso/erros
│       ├── services/             # serviços compartilhados
│       └── modules/              # auth, donations, donors etc.
└── docs/
    ├── 00-decisoes-escopo.md
    ├── 01-estrutura.md
    ├── 02-mer.mmd
    ├── 02-modelo-dados.md
    ├── 03-provedor-pix.md
    ├── 04-requisitos.md
    ├── 05-backlog.md
    ├── 06-seguranca.md
    ├── 07-publicacao.md
    ├── 08-validacao-ong.md
    ├── 09-revisao-escopo.md
    ├── 10-padroes-api-git.md
    └── creditos-imagens.md
```

**Monorepo:** um único repositório para frontend, backend e documentação. **`.gitkeep`:** arquivo vazio que permite manter uma pasta no Git. **`.env.example`:** nomes de variáveis e valores falsos; as credenciais reais são configuradas fora do Git. **`VITE_*`:** valores visíveis no navegador, jamais segredos.

## 2. Tecnologias e motivo

| Camada | Escolha | Motivo |
|---|---|---|
| Interface | React + Vite + React Router | Componentes, páginas e navegação familiar ao curso |
| Estilo | Tailwind CSS | Layout responsivo com classes simples |
| Servidor | Node.js + Express | API REST em JavaScript |
| Banco | MySQL | Relacionamentos, histórico e integridade |
| ORM | **Sequelize v6** | Código JavaScript, modelos simples e migrations |
| Testes | Jest/Vitest + Supertest | Validar API, autenticação e integrações |
| Infra | Docker Compose opcional para MySQL | Reproduzir banco local sem instalar tudo manualmente |

**ORM:** mapeia tabelas SQL para objetos JavaScript; não dispensa conhecer SQL. **Migration:** alteração versionada do esquema do banco. **Seed:** dados iniciais; `seed:demo` só em desenvolvimento, jamais em produção.

## 3. Backend por módulos

`auth`, `donations`, `donors`, `volunteers`, `projects`, `campaigns`, `blog`, `transparency`, `reports`, `contact` e `settings`. Cada módulo poderá ter `routes`, `controllers`, `services`, `repositories` e `validators` quando entrar em implementação; **não criar código dessas funcionalidades na Etapa 0**.

## 4. Ambiente real vs desenvolvimento

- Desenvolvimento: dados fictícios, e-mail de teste, conta sandbox do Pix, nunca dados pessoais reais.
- Produção: domínio + HTTPS, dados autorizados da ONG, banco protegido, backup, credenciais seguras e perfil individual para cada administrador.
- Se faltarem variáveis críticas de produção, API não deve iniciar; sem credencial válida do Pix, **Doações em breve**.
- Devemos entregar instruções de manutenção e de restauração, com responsável da ONG designado.


## Arquitetura real em 29/10/2026 (correção AUD-035)

A implementação atual é um **monólito Express com rotas → modelos Sequelize** e funções de validação em `src/utils/`.
As pastas `src/modules` são reservas antigas, **não** controllers/repositories completos.
Não afirmar à banca que as camadas de serviços e repositórios foram implementadas.
Em futuras refatorações, mover primeiramente regras de anonimização, totais e conciliação para funções próprias testáveis.
