# Etapa 1 de 6 — Fundamentos, código consolidado

**Data:** 29/10/2026  
**Projeto:** Solidários do Amor — ONG real  
**Estado:** implementação da Etapa 1 concluída em código; **homologação/integração e envio real de e-mail pendentes**. Não declarar etapa pronta para produção antes dos testes.

## O que foi incluído

1. **Monorepo preservado:** `frontend`, `backend`, `docs` e mesmo nome da pasta. Não recriar Git, repositório ou branches.
2. **Backend:** Node.js/Express, Sequelize v6, MySQL, autenticação por cookie httpOnly e JWT, CSRF, perfis `admin`, `gestor`, `editor`, bloqueio após tentativas e troca obrigatória da senha inicial.
3. **Migrações:** `001_roles_users.sql` e `002_photos_raffle.sql` são preservadas; `003_mer_completo.sql` acrescenta 17 tabelas. **São 19 tabelas do MER**, além de `photos` e `raffle_settings`, resultando em **21 tabelas de negócio**. `schema_migrations` é técnica e fica fora do MER.
4. **Seeds:** `seed:base` para perfis/admin e `seed:demo` opcional, separado, com dados marcados **Dados de demonstração** e sem ativar publicação. `seed:demo` exige `ALLOW_DEMO_SEED=SIM` e não roda em produção.
5. **Fotos e rifa:** interface + API persistentes. Fotos privadas não aparecem no site público; aprovação e edição/exclusão de foto publicada exigem `admin` ou `gestor`. Rifa externa só pode ser habilitada após revisão declarada por admin/gestor. **Sem pagamentos no site.**
6. **Recuperação de senha:** nova tela `Esqueci minha senha`, solicitação genérica sem revelar contas existentes, limitação de solicitações, token aleatório de 256 bits com SHA-256 no banco, expiração de 30 minutos e uso único. Ao redefinir, as sessões anteriores são invalidadas. Integração de envio via API HTTPS da Resend, **desativada até preencher as variáveis privadas do backend**.
7. **Testes de código:** testes automatizados de validação de e-mail/senha, fotos, rifa e geração de token/serviço de envio com mock. Não são substitutos de testes reais de integração.

## Situação registrada pelo usuário nesta conversa

- `npm ci` do backend: dependências instaladas; npm informou duas vulnerabilidades moderadas a auditar.
- `npm test` anterior: 5 testes aprovados antes da migração 003 e da recuperação de senha.
- `npm run migrate` anterior: migrações 001 e 002 aplicadas no MySQL local; **003 ainda não foi aplicada**.
- Backend ativo na porta `3000` e `/api/v1/health` retornou `status: ok`.
- Frontend em `http://localhost:5173` e painel `/admin` acessado com perfil admin.
- Tela `/admin/fotos` aberta; o usuário começou a salvar foto em rascunho. **Não foi confirmada a persistência nem a publicação por teste integrado.**

## O que a equipe executará na fase de testes (não executado no MySQL do usuário)

1. Fazer backup do banco e de `backend/uploads/gallery` antes de sobrescrever arquivos ou migrar.
2. Preservar os `.env` locais e `.git`; aplicar o ZIP sem apagar a pasta inteira; não commitar segredos.
3. Em `backend`, rodar `npm ci`, `npm run migrate` (aplica 003) e `npm test`.
4. Confirmar as 19 tabelas do MER, mais `photos` e `raffle_settings`, com as FKs no MySQL.
5. Confirmar o login/saída, troca inicial, bloqueio de senhas erradas, acesso 401/403 e CSRF.
6. Com foto de teste sem pessoas: salvar rascunho, conferir que a galeria pública não mostra; autorizar e publicar com admin; testar bloqueio para editor; despublicar e excluir.
7. Com rifa **ainda desativada**, conferir regras de ativação, confirmação e link HTTPS, sem processar compra.
8. Se a ONG autorizar e possuir domínio de envio verificado, configurar `RESEND_API_KEY`, `MAIL_FROM` e `PUBLIC_SITE_URL` em `backend/.env`; testar e-mail e redefinição em ambiente de homologação. Nunca enviar link/token para logs.
9. Rodar `npm ci` e `npm run build` no frontend; inspecionar responsividade, navegação, acessibilidade e páginas de erro.
10. Executar `npm audit` para avaliar as duas vulnerabilidades moderadas, corrigindo com revisão das versões — não usar `npm audit fix --force` às cegas.
11. Aprovar conteúdo, fotos, privacidade e segurança pela ONG e equipe antes de qualquer publicação. **Não ligar Pix nem cobrar doações ou rifas reais nesta etapa.**

## Dependências externas e riscos

- O funcionamento real da recuperação depende de contratação/homologação de um provedor de e-mail e configuração de domínio; não há chave fictícia funcional no ZIP.
- A estrutura de doações é preparatória, não processa dinheiro, não cria cobranças nem indicadores públicos. Regras de compatibilidade projeto-campanha, consentimento exclusivo e status financeiros ainda deverão ser validadas nas APIs de fases posteriores.
- A tabela `roles` da migração original 001 usa `name` único para o nome técnico do perfil; o MER previa adicionalmente `slug` e `created_at`. A migração 003 preserva a tabela existente e não força uma alteração destrutiva de usuários ativos. Se o MER exigir esses dois campos exatos, a equipe deverá aprovar a migração de compatibilidade antes de produção.
- `seed:demo` nunca deve ser executado no banco real.
- Nenhuma alteração no GitHub é feita ao baixar o ZIP; o usuário pode revisar `git diff` e versionar somente depois dos testes.

## Fora do escopo da Etapa 1

Site público com conteúdos definitivos e formulários integrados, CRM de doadores/voluntários, automação de e-mails de agradecimento e contato, Pix real, recorrência, webhooks, transparência pública, implantação e suporte. São etapas seguintes; **não interpretar a presença das tabelas como essas funções já implementadas**.
