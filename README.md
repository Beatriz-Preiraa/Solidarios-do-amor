# Projeto Solidários do Amor

Site React + Vite de uma ONG real, com backend Node.js/Express, PostgreSQL no Supabase e Sequelize v6. Esta pasta é uma **atualização do projeto existente**, não um repositório novo.

## Etapa 2 — Conteúdo público e contato

O código foi ampliado com endpoints públicos para projetos publicados e indicadores verificados, página de contato protegida e caixa de mensagens exclusiva para admin/gestor. O formulário fica **desativado por padrão** até aprovação do aviso de privacidade.

**Ao atualizar uma pasta que já foi testada:** a versão do seu computador contém correções recentes do `uuid` e das fotos. O pacote da Etapa 2 incorpora a mesma configuração, mas preserve seus arquivos `.env`, `.git`, `backend/uploads/` e os dados do MySQL. Confira o diff antes de copiar. Leia `docs/16-etapa-2-site-publico.md`.

## Incluído nesta entrega

- Páginas públicas: Início, Sobre nós, Projetos, Rifa Online, Informações, Fotos, Voluntariado e Contato.
- Login administrativo com perfis (`admin`, `gestor`, `editor`), troca de senha inicial obrigatória, cookie httpOnly e proteção CSRF.
- Gerenciamento de fotos por API/PostgreSQL com arquivos no Supabase Storage, categorias, descrição acessível e aprovação antes de publicar.
- Link externo de Rifa Online editável apenas por administrador/gestor, **desativado por padrão**.
- Migrações 001, 002 e 003 (MER de 19 tabelas e duas extensões), seed base e seed de demonstração separado.
- Recuperação de senha por e-mail com token de uso único (depende de configuração externa de remetente).
- Testes unitários e documentação em `docs/`.

## Atualizar sem perder histórico do Git

1. Faça backup da pasta atual. Extraia o ZIP **fora** da pasta já existente no seu computador.
2. Copie os arquivos desta pasta `Projeto_Solidarios_do_Amor` para dentro da pasta original, conferindo cada sobrescrita. Preserve a pasta `.git`, seus arquivos `.env`, uploads e alterações locais que não estejam neste ZIP. Não inicialize outro repositório.
3. Confira `git status` na branch que você já usa (por exemplo `desenvolvimento-site`) antes de criar um commit. Este ZIP não altera o GitHub automaticamente.
4. Siga `SUPABASE_SETUP.md` para configurar Supabase, rodar migrações e criar o primeiro usuário; rode `npm install` e `npm run dev` em `frontend` para abrir o site.

## Observações para publicar

A ONG é real. **Não use dados de demonstração como informações reais.** Confirme informações oficiais, direito de uso das fotos e autorizações das pessoas retratadas (especialmente menores). Parte das imagens institucionais importadas anteriormente ainda pode depender dessa validação. O link de rifa é externo e depende de análise jurídica e aprovação da ONG. Pix e pagamentos reais continuam desativados. Não publique sem HTTPS e testes integrados com um projeto Supabase de teste.

Veja `docs/15-etapa-1-consolidada.md` para o fechamento da Etapa 1, as configurações pendentes e os testes que ainda faremos.

## Atualização v10 (30/10/2026)

CRM integrado com relacionamentos, compromissos, estoque, entregas, indicadores, histórico de operações, campos financeiros ampliados e atalho configurável do WhatsApp institucional.

- Em um banco Supabase ainda não migrado, execute `cd backend` → `npm run migrate` antes de usar o novo painel.
- Acesse `/admin/crm/resumo` após entrar pelo login administrativo.
- Número do WhatsApp: configure em `/admin/conteudo` no campo **Telefone institucional**; até lá o atalho fica sem link.
- Leia `docs/28-crm-integrado-versao-10.md` para escopo, permissões e recursos ainda pendentes de homologação.


## Banco de dados atualizado

A configuração atual usa PostgreSQL no Supabase. Consulte `SUPABASE_SETUP.md` para conexão via Session Pooler, bucket privado de fotos, migrações e configuração local. Os documentos anteriores que citam MySQL descrevem o histórico da implementação.
