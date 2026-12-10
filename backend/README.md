# Backend — Projeto Solidários do Amor

API em Node.js/Express + PostgreSQL (Supabase) + Sequelize v6. Inclui login administrativo, fotos persistentes, link externo da rifa **desativado por padrão**, a estrutura de 19 tabelas do MER e recuperação de senha opcional por e-mail.

## Configurar no Windows / PowerShell

Siga o guia principal `../SUPABASE_SETUP.md`. Resumo:

1. Crie o projeto Supabase e o bucket privado `ong-gallery`.
2. Copie `backend/.env.example` para `backend/.env` e preencha DATABASE_URL do Session Pooler, JWT_SECRET, SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.
3. Dentro desta pasta, execute `npm install`, `npm run migrate`, `npm run seed:base`, `npm test` e `npm run dev`.
4. Abra `http://localhost:3000/api/v1/health`. Em outro terminal, execute o frontend conforme `../frontend/README.md`.

## Migração para Supabase

A conexão utiliza PostgreSQL via Session Pooler e o driver `pg`. Configure também o bucket privado `ong-gallery` para persistência de fotos em produção. Consulte `../SUPABASE_SETUP.md`; não use as instruções MySQL dos documentos históricos.

## Rotas

- `GET /api/v1/health` — saúde da API (não comprova a conexão de cada requisição ao banco).
- `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`, `POST /api/v1/auth/change-password` — autenticação existente.
- `POST /api/v1/auth/forgot-password` e `POST /api/v1/auth/reset-password` — recuperação de senha com token aleatório armazenado como hash, 30 min de validade, uso único e invalidação de sessões.
- `GET /api/v1/photos` — retorna somente fotos aprovadas; `GET /api/v1/photos/:id/image` — imagem aprovada pública; não aprovada somente para a equipe autenticada com senha definitiva.
- `GET /api/v1/admin/photos`, `POST /api/v1/admin/photos`, `PUT /api/v1/admin/photos/:id`, `DELETE /api/v1/admin/photos/:id` — cadastro/edição protegidos. Apenas administradores/gestores aprovam fotos; editores enviam rascunhos.
- `GET /api/v1/raffle` — só exibe link previamente ativado; `GET /api/v1/admin/raffle`, `PUT /api/v1/admin/raffle` — configuração exclusiva de admin/gestor.

Para mutações administrativas, é necessário login com cookie httpOnly e cabeçalho `X-CSRF-Token`, devolvido pelo login ou `/auth/me`. A API também verifica a origem configurada em `CORS_ORIGIN`, e tem rate limit de login.

As fotos são reduzidas a WebP no navegador, limitadas a 1,5 MB após codificação e armazenadas no bucket privado `ong-gallery` do Supabase Storage quando as variáveis de Storage estão configuradas; apenas os metadados ficam no PostgreSQL. Em desenvolvimento local, o backend pode usar `backend/uploads/gallery/` como fallback. **Faça backup do banco e dos objetos do Storage.** Esta pasta nunca deve ser adicionada ao Git. A aprovação deve ser feita somente com autorização para uso das imagens. Fotos pré-existentes no ZIP não são importadas/publicadas automaticamente.

## Banco de dados e dados de exemplo

- `001_roles_users.sql`: autenticação e perfis.
- `002_photos_raffle.sql`: galeria aprovada e configuração de link externo.
- `003_mer_completo.sql`: 17 tabelas restantes do MER de 19 (19 do MER + 2 extensões = 21 tabelas de negócio).
- `npm run seed:base` insere perfis e administrador inicial, preservando usuários já existentes.
- `npm run seed:demo` é **opcional e bloqueado em produção**; precisa `ALLOW_DEMO_SEED=SIM` no backend/.env de desenvolvimento. Insere apenas dois registros identificados como demonstração e em rascunho. Nunca execute num banco real da ONG.
- A migração 003 é somente estrutura. **Não ativa** Pix, doações, contatos, publicações ou e-mails transacionais.

## Configurar recuperação de senha (somente quando a ONG autorizar)

1. Valide um domínio de envio com o provedor Resend e configure **apenas em `backend/.env`**: `RESEND_API_KEY`, `MAIL_FROM` (ex.: `contato@dominio-da-ong.example`) e `PUBLIC_SITE_URL` (endereço do frontend, ex.: `http://localhost:5173` em desenvolvimento; HTTPS em produção).
2. Não use `.env.example` com credenciais reais, nem coloque essas variáveis como `VITE_*`.
3. Acesse `/admin/esqueci-senha` e siga o link de 30 min por e-mail. Sem configuração, a API responde 503, sem simular mensagem enviada. A API não informa se um e-mail pertence à equipe.
4. Depois de redefinir, a sessão anterior é invalidada. **Entrega de e-mail real não foi testada nesta entrega**; homologar remetente, DNS e fluxo em um ambiente de testes antes de publicar.

## Limites e validação

Os testes automatizados locais são unitários para validação de senha, e-mail, imagens e link da rifa. **Não são testes integrados com PostgreSQL/Supabase e navegador.** Antes de publicar, execute os testes de fluxo do documento `docs/14-etapa-1-fotos-rifa-seguranca.md`, verifique HTTPS, backups, permissões, autorizações das fotos e faça uma revisão externa de segurança.

Não existe compra de rifas, pagamento, transferência Pix, sorteio nem recebimento de doações nesta entrega. Recuperação de senha foi codificada, mas depende da configuração do provedor. E-mails de agradecimento/contato, APIs de outros módulos e pagamentos ficam para etapas futuras.

## Etapa 2 — site público e contato

Rotas públicas: `GET /api/v1/public/capabilities`, `GET /api/v1/public/projects`, `GET /api/v1/public/indicators` e `POST /api/v1/public/contact`.

`POST /public/contact` fica desligado por padrão (`CONTACT_FORM_ENABLED=false`). Depois da **aprovação escrita do aviso de privacidade e da definição de retenção de dados**, configure `CONTACT_FORM_ENABLED=true` no `backend/.env`; não em `frontend/.env`. Os dados são gravados em `contact_messages` e o registro da confirmação do aviso em `consent_records`. Não é necessário novo SQL: tabelas da migração 003. Limites de tamanho, honeypot, rate limit por IP e filtro de origem são aplicados.

`GET /api/v1/admin/contact-messages` exige perfil `admin` ou `gestor`. O painel `/admin/contatos` consulta essa rota; não compartilhe prints com dados pessoais.

Para e-mail de notificação sem dados do visitante, configure `RESEND_API_KEY`, `MAIL_FROM`, `PUBLIC_SITE_URL` e `CONTACT_NOTIFY_EMAIL`, após contratação e autorização. Erros de notificação não desfazem a mensagem salva.

Indicadores: apenas registros com `verified_at` preenchido podem aparecer, e exclusivamente se `PUBLIC_VERIFIED_INDICATORS=true`; deixe falso até autorização e verificação de origem. Projetos públicos são filtrados por `status = 'publicado'`. Nunca publique informações internas ou fictícias.

**Aviso:** use `npm ci` e `npm test` após mesclar. O backend utiliza o driver `pg`; execute `npm install` para gerar o lockfile local; confirme com `npm audit` e testes integrados em sua máquina antes de publicar.
