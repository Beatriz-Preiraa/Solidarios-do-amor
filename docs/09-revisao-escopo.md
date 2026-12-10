# 09 — Registro da revisão de escopo e situação da Etapa 0

**Revisado para este pacote em 28/10/2026.** A ONG é **real**, o site será colocado no ar, mas a documentação não equivale a um site implementado. Esta tabela descreve **o conteúdo entregue neste ZIP**, não certifica que os arquivos já estejam no seu VS Code ou enviados ao GitHub.

| Arquivo / área | Falha anterior ou lacuna | Correção incorporada neste pacote | Situação |
|---|---|---|---|
| `00-decisoes-escopo.md` | ONG descrita como não real; doações reais negadas | ONG real, publicação prevista e Pix produtivo após homologação | PRONTO NO ZIP; conferir ao copiar |
| `01-estrutura.md` | Estrutura sem clareza de implantação real | Monorepo existente, Sequelize v6 e ambientes separados | PRONTO NO ZIP |
| `02-modelo-dados.md`/`02-mer.mmd` | Declaração antiga sobre doações, campos de bloqueio/autorização faltando | 19 tabelas, login seguro, autorização Pix, sugestão de eventos pendente | PRONTO NO ZIP; extensão precisa de aprovação |
| `03-provedor-pix.md` | Recomendação confundida com aprovação | Mercado Pago x Asaas x Efí com fontes, taxas condicionais e elegibilidade | PRONTO NO ZIP; decisão pendente |
| `04-requisitos.md` | Requisitos reais, papéis, histórias e casos ausentes | RF/RNF numerados, perfis, diagrama e 5 histórias | PRONTO NO ZIP |
| `05-backlog.md` | Riscos/sprints de operação real ausentes | Sprints 1–6, riscos, dependências, margem de homologação | PRONTO NO ZIP |
| `06-seguranca.md` | Checklist completo de produção ausente | CSRF, segredo, hash, webhook, LGPD, backups, incidentes | PRONTO NO ZIP |
| `07-publicacao.md` | Sem deploy, rollback ou responsável | Plano de implantação e operação real condicionado a aceite da ONG | PRONTO NO ZIP |
| `08-validacao-ong.md` | Dados da ONG não coletados | Checklist de pendências, sem expor PII | DOCUMENTADO; pendente ONG |
| `10-padroes-api-git.md` | Fluxo Git e API incompletos | Convenções REST, status e fluxo `planejamento` → PR → `main` | PRONTO NO ZIP |
| `creditos-imagens.md` | Créditos não definidos | Modelo preenchível; nenhuma mídia usada | PRONTO NO ZIP |

## Impacto nas etapas seguintes

- **Etapa 1:** migrations do MER de 19 tabelas, `users.failed_login_attempts`/`locked_until`, `seed:base` em produção, recuperação de senha com token hash, e-mails com credenciais só no backend; ambientes separados.
- **Etapa 2:** páginas reais com conteúdo autorizado, LGPD, créditos e indicadores verdadeiros; dados ausentes = “Dados em atualização”.
- **Etapa 3:** CRM privado, permissões e anonimização com retenção financeira; dados reais fora do Git.
- **Etapa 4:** Pix sandbox primeiro; autorização Pix Automático; definir/auditar eventos idempotentes e conta da ONG; sem Pix simulado em produção.
- **Etapa 5:** transparência documentada, voluntariado com privacidade, relatórios sem CSV Injection.
- **Etapa 6:** homologação/aceite da ONG, domínio, HTTPS, backup/restauração, publicação com rollback, ativação do Pix real e suporte.

## Verificação no VS Code, antes do próximo commit

- [ ] Backup da pasta local efetuado.
- [ ] O ZIP foi extraído **fora** da pasta do projeto; só o conteúdo foi mesclado na raiz existente.
- [ ] `git branch --show-current` mostra `planejamento`.
- [ ] `git status` mostra arquivos novos/alterados; não existe `.env` rastreado.
- [ ] `git diff -- docs/` revisado (atenção aos dois arquivos que já tinham alterações locais).
- [ ] Buscar a expressão antiga que classificava a entidade como inventada; **não deve restar nenhuma afirmação desse tipo** nos documentos.
- [ ] `docs/02-mer.mmd` e diagrama embutido em `02-modelo-dados.md` equivalentes.
- [ ] Decisões de provedor Pix e 20ª tabela encaminhadas à equipe para aprovação.
- [ ] Nenhum commit, push, PR ou merge foi feito automaticamente por este pacote.

## Próximo commit sugerido (não executar sem confirmação)

```powershell
git status
git add README.md docs/ .gitignore .env.example backend/.env.example frontend/.env.example
git diff --staged --name-only
git commit -m "docs: corrige planejamento para ong real"
git push origin planejamento
```

Revisar o diff dos arquivos e os padrões de segurança **antes** de usar `git commit`. `git push` exige aprovação explícita do responsável e a revisão de um colega antes de PR.
