# Revisão de auditoria — correções técnicas de 29/10/2026

**Base:** ZIP consolidado das Etapas 3 a 6, que não contém a última branch local do desenvolvedor.
**Estado:** implementação parcial e verificações locais; **NÃO PUBLICAR** sem homologação.

## Mudanças no código

- **AUD-016:** a autorização documental agora tem referência exigida para publicar fotos; `006_auditoria_privacidade.sql` adiciona coluna e despublica aprovações antigas sem referência. Fotos distribuídas no frontend deixam de aparecer sem decisão da ONG. **Referência digitada não substitui validação da autorização pela instituição**.
- **AUD-019, AUD-025:** registro de referência de autorização de voluntários e depoimentos em `consent_records`, criado em transação; a decisão de base legal permanece institucional/jurídica.
- **AUD-026:** anonimização de voluntários e mensagens por rotas administrativas com RBAC e CSRF, mais script de limpeza controlada. Solicitações de acesso/exportação e prazos ainda precisam do processo da ONG.
- **AUD-024, AUD-027:** novas travas para o contato público (política formal configurada), mapa técnico de dados pendente de aprovação e avisos na interface. **A política jurídica não foi aprovada**.
- **AUD-028, AUD-030:** procedimento documentado de backup, restauração e usuários MySQL restritos. A migração existente continua vulnerável a execução parcial de DDL (não foi possível verificar MySQL neste ambiente).
- **AUD-029:** avisos contra inserção de dados sensíveis em campos livres.
- **AUD-033, AUD-039:** testes HTTP/RBAC/CSRF adicionais e pipeline CI; precisam executar com dependências instaladas no GitHub.
- **AUD-034:** paginação de mensagens, fotos, voluntários, campanhas e finanças; outras listas legadas ainda requerem navegação paginada.
- **AUD-035, AUD-037, AUD-038:** arquitetura real documentada, rota placeholder removida e erros 404 de fotos em JSON.
- **AUD-040, AUD-041:** títulos/metadados por rota, noindex administrativo e robots geral bloqueado até aprovação do domínio. Canonical só com domínio informado; `sitemap.xml` fica pendente até homologação.
- **AUD-042, AUD-044, AUD-045:** contrastes revisados por CSS, foco no conteúdo após troca de rota, Escape no menu móvel e dimensões em elementos de imagem relevantes.
- **AUD-043:** banner externo substituído pela identidade visual local; mídia de pessoas não deve ser publicada antes da autorização.

## Pendências que não podem ser declaradas resolvidas

1. **Críticas AUD-016 e AUD-024:** revisar autorizações reais das imagens, política, canal LGPD, base legal, titulares, responsáveis e operadores com a ONG e suporte jurídico. Sem isso, não publicar.
2. **Escopo Pix / recorrência:** provedor não homologado, credenciais e webhooks não implementados. Nenhuma receita fictícia deve aparecer como real.
3. **LGPD:** mapa, prazos, processo de acesso/exportação e comprovação de base legal a aprovar; restrição do cadastro de voluntários exige protocolo interno real.
4. **Qualidade:** testes de integração real com MySQL, RBAC completo (usuários reais por perfil), backups/restauração, Lighthouse, revisão de contraste WCAG com navegador/leitor de tela, permissões de hospedagem e checagem de histórico Git.
5. **AUD-030/031:** aplicação de migrações DDL parcialmente falhadas e integridade de `consent_records` em dados históricos precisam ser revisadas antes de impor CHECK/ON DELETE. Evitar migration destrutiva automática.
6. **AUD-034/036:** paginação e legibilidade de alguns módulos antigos ainda não totalmente resolvidas; formatação automatizada com Prettier/ESLint dependerá da atualização dos lockfiles e testes.
7. **AUD-001–023:** o arquivo da auditoria recebido contém parte desses blocos apenas em resumos; a rastreabilidade integral depende do relatório completo de achados.

## Instalação segura

1. Preservar a branch Git, `.env`, `uploads/` e o backup do MySQL. **Não sobrescrever o projeto local com o ZIP consolidado.**
2. Revisar alterações do pacote antes de aplicar; arquivo `photos.js` está ligado à migração 006.
3. Fazer backup do MySQL e fotografias, aplicar migration 006 em homologação.
4. Rodar `npm ci`, `npm test`, `npm audit` no backend; no frontend preservar o lockfile atualizado da sua branch, ou regenerá-lo com `npm install` antes de rodar `npm ci`, `npm run build`, `npm audit`.
5. Testar rotas administrativas com cada perfil, as fotos antigas privadas, publicação com referência, mensagens, CRM, financeiro e paginação.
6. Só fazer commit após conferir `git diff --cached`, `git status` e evitar `.env`, fotos privadas e dados pessoais.

**Nota:** este arquivo não é parecer jurídico, certificado de acessibilidade nem homologação de produção.

## Evidências locais deste pacote

- Backend: `npm test` com dependências da cópia anterior no ambiente isolado, **27/27 aprovados**, incluindo 3 verificações novas de HTTP, RBAC e CSRF; nenhum MySQL real foi acessado nesses testes.
- JavaScript do backend: `node --check` em todos os arquivos, sem erro de sintaxe.
- Frontend: os arquivos JS/JSX foram analisados sintaticamente pelo parser TypeScript, sem erros de sintaxe; **o build de produção não foi executado** porque a rede deste ambiente não permitiu obter as dependências atuais.
- `npm audit` atualizado e Lighthouse não foram executados; os resultados anteriores do computador não certificam esta nova versão.
- Nova migration 006 **não foi aplicada ao banco real** e precisa de backup/homologação.
- Os ZIPs foram verificados por integridade e não incluem `.env`, `node_modules`, fotos pessoais não homologadas ou lockfile de frontend incompatível.
