# 10 — Padrões do projeto: nomes, API e Git

## 1. Nomes e estilo

- Código, nomes de tabelas, arquivos e rotas: **inglês**, `snake_case` em colunas MySQL, arquivos JS simples.
- Textos de telas, mensagens e documentação: **português do Brasil**.
- Classes/componentes React: `PascalCase`; funções/variáveis: `camelCase`.
- API REST sob `/api/v1`; usar nomes plurais (`/projects`, `/donations`).
- JSON em `camelCase` (apresentação) se adotado; registrar transformação para colunas `snake_case` de Sequelize.
- Status de banco podem permanecer `pendente`, `confirmado`, `expirado`, `cancelado`, definidos no MER; não misturar strings sem contrato.

## 2. Contrato simples de resposta da API

Sucesso (exemplo de **estrutura**, sem dado real):

```json
{ "success": true, "data": { "id": 123 }, "message": "Operação concluída" }
```

Falha (exemplo de **estrutura**):

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Dados inválidos" } }
```

- 200/201: consulta/criação; 400: entrada inválida; 401: não autenticado; 403: sem permissão; 404: não encontrado; 409: conflito/duplicação; 429: excesso de tentativas; 500: erro interno genérico.
- Não devolver SQL, stack trace, senha, token, e-mail de terceiro ou dados internos.
- Erro de login genérico mesmo se e-mail não existir; status Pix público com mínimo de informação.

## 3. Fluxo de Git — projeto já existente

1. **NÃO** executar `git init`, `git remote add origin` ou recriar `planejamento`.
2. Trabalhar na branch existente `planejamento`, revisar `.gitignore`, commits pequenos (Conventional Commits).
3. No fim da Etapa 0: `git push origin planejamento`, abrir **Pull Request para `main`**, solicitar revisão de colega e realizar merge **com commit de merge**; sem push direto na `main`.
4. Atualizar a `main` local e criar **tag anotada** da entrega, com nome adaptado à branch real: `v0.0-planejamento` (sugestão; equipe aprova).
5. Em etapas 1–6, criar branch própria a partir de `main` atualizada; PR, revisão, merge e tag ao terminar.

### Commits sugeridos

- `docs: corrige planejamento para ong real`
- `docs: registra requisitos e casos de uso`
- `docs: adiciona backlog e checklist de seguranca`
- `docs: adiciona plano de publicacao`

**Conventional Commits:** prefixos como `docs:`, `feat:`, `fix:`, `test:`, `chore:` ajudam a entender a natureza da alteração. A equipe pode usar `docs:` na Etapa 0.

## 4. Comandos de verificação (PowerShell)

```powershell
git branch --show-current
git status
git check-ignore -v .env
git diff --name-only
git diff --staged --name-only
```

Para visualizar alterações com acentos no PowerShell, confirme que os arquivos do VS Code estão salvos em **UTF-8**. Avisos LF/CRLF não implicam vazamento nem falha de commit, mas evite reformatar documentos inteiros sem necessidade.

## 5. Critérios de entrega final da Etapa 0

- [ ] Decisões registradas, provedor Pix formalmente aprovado ou pendência impeditiva explicitamente aceita.
- [ ] MER coerente com implementação real; eventual tabela de eventos deliberada.
- [ ] Requisitos, histórias, sprints, segurança, publicação e validações com ONG revisados.
- [ ] Revisão de arquivos e PR feitos por colega; branch mesclada e tag anotada quando aprovada.
- [ ] Sem código de funcionalidade e sem `.env`, credencial ou dados pessoais reais versionados.

**Só iniciar a Etapa 1 após o “OK” do responsável e a conclusão dos critérios aprovados.**
