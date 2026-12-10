# Etapa 1 — autenticação, fotos e link externo da Rifa Online

> Nota: o fechamento consolidado, incluindo o MER completo e a recuperação de senha, está em `15-etapa-1-consolidada.md`.

## Ponto de partida

Continuação da última versão do projeto enviada pelo responsável em 29/10/2026, preservando o código existente. O monorepo existente foi mantido: `frontend`, `backend`, `docs`. Nenhum `.git` nem `.env` real foi incluído. Não houve acesso ao repositório GitHub nem ao banco MySQL local durante a criação deste pacote.

## Implementado

1. Backend: migração `002_photos_raffle.sql` com `photos` e `raffle_settings`. A migração 001 de usuários/perfis foi preservada.
2. Fotos: API pública lista apenas imagens aprovadas; painel privado permite adicionar, editar e excluir, com validações de tamanho e assinatura binária. Somente `admin`/`gestor` autorizam publicação; `editor` pode salvar rascunhos privados.
3. Arquivos são guardados em `backend/uploads/gallery` e não vão ao Git. A API serve imagens não aprovadas apenas para usuário da equipe autenticado, usando a sessão existente.
4. Rifa: configurável pelo admin/gestor; URL HTTPS com confirmação explícita; estado inicial desativado; a página pública mostra link externo apenas se ativo. **Sem sorteio, compra ou pagamento neste site.**
5. Frontend: administração de Fotos e Rifa por API, e galeria pública conectada ao backend. Durante desenvolvimento, a galeria mostra conteúdo da versão anterior como prévia até conseguir resposta da API; em produção, mostra somente fotos aprovadas no banco.
6. Segurança: perfis no backend, token CSRF em toda mutação, validação de imagem e link, proteção de rotas privadas. A autorização jurídica/contratual é responsabilidade da ONG e não pode ser garantida pelo software.

## Validação manual obrigatória no computador com MySQL

1. Configure um MySQL de **desenvolvimento**, `backend/.env` e `frontend/.env` conforme os exemplos. Rode `npm run migrate` e `npm run seed:base` dentro do backend. Confirme a migração 002 em `schema_migrations`.
2. Rode `npm test` no backend. Depois `npm run dev` tanto no backend quanto no frontend. Verifique `/api/v1/health` e `/admin/login`.
3. Login: senha errada deve falhar; senha inicial exige troca; login com senha definitiva acessa `/admin`; logout invalida o cookie. Teste sessão expirada e recarregamento de `/admin/fotos` diretamente.
4. Fotos: salve uma foto como não aprovada; ela **não** deve aparecer em `/fotos` nem no GET público. Faça login como editor e confirme que não é possível publicar. Faça login como admin/gestor, confirme autorização e publique; veja na galeria em janela anônima. Edite, despublique, exclua e verifique que imagens privadas não ficam públicas. Teste arquivo inválido e muito grande.
5. Rifa: desativada inicialmente; tente ativar sem URL, URL HTTP ou sem marcar autorização — o servidor deve rejeitar. Ative com HTTPS após confirmação; confira a página pública; depois desative. Teste que o editor não consegue modificar a configuração.
6. Segurança: acesse `GET /api/v1/admin/photos` sem login (esperado 401); faça `POST`/`PUT` sem o cabeçalho CSRF (esperado 403) e com origem diferente da configurada (esperado 403). Confira o limite de tentativas de login. Inspecione console e logs sem exposição de segredos.
7. Publicação: confira autorização de todas as imagens e textos da ONG, HTTPS, cookies seguros, cópia de segurança de `backend/uploads/gallery` + MySQL, política de privacidade e revisão de segurança com a equipe.

## O que NÃO foi validado automaticamente

- Conexão com seu MySQL e persistência de ponta a ponta, pois não há banco configurado neste ambiente.
- Build do React com `npm run build`, pois as dependências npm não estavam instaladas nesta execução.
- Configuração real de hospedagem, HTTPS e permissões dos diretórios.
- Aprovação jurídica de rifa, consentimento dos retratados e CNPJ/contatos.

## Próximas fases

O MER completo tem mais módulos que estas tabelas. Seguem pendentes: recuperação de senha por e-mail, doações/Pix, automações de contato, cadastro de voluntariado/CRM e os fluxos restantes definidos no planejamento. Não confundir o painel administrativo inicial com um sistema pronto para produção.
