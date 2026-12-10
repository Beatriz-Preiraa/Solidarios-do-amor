# Etapa 3 — Painel administrativo (CRM) | Bloco inicial

**Projeto:** Solidários do Amor (ONG real)  
**Data:** 29/10/2026  
**Situação:** implementação inicial pronta para integração/testes locais; NÃO homologada para produção.

## Escopo desta entrega

- Menu administrativo e rotas privadas para CRM: resumo, doadores, projetos, conteúdo institucional e usuários.
- Dashboard: contagem de doações reais confirmadas, valor em centavos, doadores não anonimizados, voluntários, campanhas ativas e últimas doações confirmadas.
- Doadores: cadastro, edição, pesquisa, paginação, histórico (até 100 registros), exclusão sem histórico e anonimização transacional. A anonimização remove o vínculo das doações, mas não apaga seus valores ou status; assinaturas permanecem vinculadas apenas a um registro sem dados pessoais.
- Consentimento de contato do doador: alteração registrada em `consent_records`. A seleção feita pela equipe não é prova jurídica de autorização; comprovante deve existir na organização.
- Projetos: criar, editar, alternar rascunho/publicado e excluir sem vínculos. O endpoint público só consulta publicados.
- Indicadores: até cinco indicadores, preenchidos somente com dados verdadeiros e verificáveis. Publicação pública depende de flag existente `PUBLIC_VERIFIED_INDICATORS=true` e `verified_at`.
- Depoimentos: criação, atualização por API e exclusão; publicação exige autorização declarada e referência interna. Exposição pública depende da variável `PUBLIC_APPROVED_TESTIMONIALS=true`.
- Institucional: missão, visão, valores, história, nome e contato em `site_settings`; exibição pública só com `PUBLIC_INSTITUTIONAL_CONTENT=true`.
- Mensagens: leitura e atualização do status `novo`, `lido`, `respondido` por usuários `admin/gestor`.
- Usuários: criação, mudança de perfil e ativação/desativação; desativar conta revoga sessões existentes. Admin não pode se desativar ou rebaixar sozinho.

## Permissões e segurança

- `admin`: recursos do painel, usuários, rifa e fotos.
- `gestor`: dashboard, doadores, mensagens e indicadores (API; interface de edição avançada a finalizar).
- `editor`: projetos, conteúdo institucional, depoimentos e fotos.
- Mutação de dados requer sessão ativa + CSRF. O servidor rejeita perfis não autorizados independentemente da interface.
- Dados reais de doadores, e-mails, tokens, senhas, consentimentos, fotos e backups NÃO são incluídos no ZIP nem devem ser commitados.
- Dados de demonstração NÃO são apresentados como impacto real.

## Arquivos alterados/nossos

- `backend/migrations/004_crm_doadores.sql` — adiciona `notes` aos doadores e campos descritivos aos projetos.
- `backend/src/models.js` — modelos Sequelize necessários ao CRM.
- `backend/src/routes/adminCrm.js` — rotas de CRM protegidas.
- `backend/src/utils/crmValidation.js` — validações independentes do banco.
- `backend/src/app.js` — registra as novas rotas.
- `backend/tests/crmValidation.test.js` — cinco testes de validação.
- `frontend/src/pages/AdminWorkspacePage.jsx` — páginas do CRM.
- `frontend/src/pages/AdminDashboardPage.jsx`, `AdminContactPage.jsx`, `App.jsx`, `AboutPage.jsx` e `styles.css` — links, edição de status, rotas, conteúdo autorizado e layout.
- `backend/src/routes/publicSite.js` — campos adicionais dos projetos publicados.
- `backend/.env.example` — flags desativadas por padrão.

## Verificações realizadas nesta entrega

- `node --test backend/tests/crmValidation.test.js`: **5 de 5**.
- `node --check` em arquivos `.js` do backend: nenhum erro de sintaxe.
- Parser TypeScript em 24 arquivos JS/JSX do frontend: nenhum erro de sintaxe.
- Testes completos de integração REST com MySQL, teste real de login/permissões e build React devem ser executados no Windows, porque o ambiente de montagem não possuía dependências completas disponíveis.

## Testes que serão necessários

1. Criar backup do banco antes de rodar `npm run migrate`; conferir que `004_crm_doadores.sql` foi aplicada.
2. `cd backend && npm ci && npm test && npm run dev`; validar acesso 401 sem sessão e 403 sem permissão.
3. `cd frontend && npm ci && npm run build && npm run dev` (preservando a versão já corrigida do `frontend/package-lock.json`).
4. Admin: criar/editar doador fictício, consentir/revogar, consultar histórico vazio, anonimizar, verificar ausência de dados privados.
5. Editor: criar projeto em rascunho (não aparece no site); publicar após autorização e verificar no público; remover publicação.
6. Gestor: visualizar mensagens e atualizar de novo para lido, e de lido para respondido.
7. Admin: criar editor, testar restrição de doadores; desativar editor e verificar sessão revogada.
8. Verificar que flags de publicação institucional continuam desativadas até aprovação da ONG.
9. Verificar zero erros com `npm audit`; auditar dependências após instalar. Não usar `npm audit fix --force` sem revisão.

## Fora deste primeiro bloco (ainda pendente)

- CRUD completo de equipe e parceiros, com gestão segura de imagens institucionais.
- Edição avançada dos indicadores pelo perfil gestor na interface (API já oferece permissão).
- API e interface para editar depoimentos existentes; no momento, API permite editar, mas o painel permite cadastrar e excluir.
- Testes de integração automatizados com banco temporário, teste de rate-limit por perfil e homologação geral.
- Blog público foi retirado do escopo do site por decisão posterior do projeto; não foi reintroduzido.
- Pix real, cobranças, relatórios financeiros e campanhas com meta continuam fora desta etapa.

**ATENÇÃO:** não aplicar por cima de projeto atual sem backup e conferência de diferenças. O último ZIP da Etapa 2 não contém os lockfiles atualizados no seu computador; este pacote entrega apenas os arquivos necessários à Etapa 3, preservando os `package.json`/`package-lock.json` e as correções de segurança já enviadas ao GitHub.
