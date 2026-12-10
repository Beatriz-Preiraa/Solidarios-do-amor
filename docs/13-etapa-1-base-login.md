# Etapa 1 — Bloco: base do backend e login

Status: **código implementado, testes integrados de recuperação de senha e migração 003 pendentes no computador da equipe**.

## Implementado

- Projeto Node.js + Express e Sequelize v6 para MySQL.
- Primeira migration SQL (`roles`, `users`), com bloqueio por tentativas de login e obrigação de trocar a senha do admin inicial.
- Script `seed:base` idempotente: cria papéis e o administrador inicial, sem imprimir senha no terminal.
- API: `/api/v1/health`, `/api/v1/auth/login`, `/api/v1/auth/me`, `/api/v1/auth/change-password`, `/api/v1/auth/logout`.
- Proteções: hash bcrypt, cookie httpOnly, CSRF, Helmet, CORS restrito, bloqueio temporário, controle de perfil, JWT com versão para invalidar sessões.
- Tela React de login e primeira troca de senha, com aviso de módulo administrativo ainda em construção.

## Ainda falta

- A migração `003_mer_completo.sql` das outras 17 tabelas foi acrescentada nesta entrega; **a execução no MySQL local ainda está pendente**.
- Testes de integração com banco, validação final de publicação e HTTPS.
- Edição persistente de fotos e rifa pelo painel, gestão de voluntários e conteúdos.
- A recuperação de senha foi implementada no backend e no frontend, mas exige configuração e homologação do remetente pela ONG. Pix e doações mensais são fases futuras.

## Nota especial

O editor `/admin/fotos` passou a usar a API com controle de perfil, MySQL e arquivos privados na migração 002. A homologação de publicação e autorizações ainda é obrigatória.

## Próximo bloco

Executar a migração 003, testar recuperação de senha com um remetente de e-mail autorizado, validar permissões e fazer revisão humana antes do commit.
