# 06 — Checklist de segurança por etapa

Este é um **checklist de implementação e verificação**, não significa que as proteções já estão programadas. O site será real, portanto nenhuma verificação crítica pode ser ignorada na produção.

## Antes de qualquer commit

- [ ] `git status` conferido; `.env`, `node_modules`, arquivos reais de `uploads`, dumps, certificados e chaves não entram no Git.
- [ ] `git check-ignore -v .env` mostra regra ativa.
- [ ] `git diff --staged --name-only` e `git diff --staged` revisados; nenhum segredo/PII.
- [ ] Os três `.env.example` têm **somente valores falsos**, sem tokens de terceiros.
- [ ] Repositório privado, PR e revisão por outro colega; sem push direto na `main`.

## Login, usuários e sessão (Sprint 1)

- [ ] Hash de senha com bcrypt/argon2; nunca guardar senha original.
- [ ] Login com mensagem genérica, rate limit e bloqueio temporário (`failed_login_attempts`, `locked_until`).
- [ ] Cookie JWT ou sessão com `httpOnly`, `SameSite` adequado e `Secure` somente com HTTPS na produção.
- [ ] CSRF: validar token em cabeçalho nas ações que mudam dados e usar `SameSite`; usar HTTPS.
- [ ] Token de recuperação aleatório, **hash no banco**, expiração curta, uso único; sem enumerar e-mails.
- [ ] `must_change_password = true` para admin inicial; uma conta por pessoa; perfil mínimo.
- [ ] CORS restrito à origem configurada, Helmet, validação (Joi/Zod), endpoints admin com RBAC.
- [ ] Erros padronizados sem `stack trace` ou dados pessoais na resposta.

## Banco, arquivos e APIs (Sprints 1–5)

- [ ] Sequelize com consultas parametrizadas e migrations versionadas; índices e FKs revisados.
- [ ] Validação de entradas e limites de tamanho; HTML do blog sanitizado.
- [ ] Upload: extensão + **assinatura/conteúdo real** e tamanho, nome aleatório, armazenamento não público indiscriminadamente, antivírus quando necessário.
- [ ] Nunca registrar nome, senha, e-mail, telefone ou token em logs por padrão; acesso aos logs controlado.
- [ ] CSV Injection: neutralizar células iniciadas por `=`, `+`, `-`, `@` e caracteres de controle ao exportar.
- [ ] Política de minimização, retenção, acesso, exclusão/anonimização; obrigações legais de guarda tratadas.
- [ ] Fotos/depoimentos de pessoas requerem autorização adequada; para menores, cuidado reforçado e responsável legal quando aplicável.

## Pix e recorrência (Sprint 4)

- [ ] Segredos do provedor somente no **backend**, separados entre sandbox e produção.
- [ ] Webhook autenticado conforme documentação do provedor escolhido; **raw body** quando exigido pela assinatura; não presumir que todos usam a mesma assinatura.
- [ ] Consultar o pagamento na API oficial antes de confirmar; status vindo do frontend nunca comprova recebimento.
- [ ] Idempotência: evento duplicado não altera status/valor repetidamente; registro de eventos exige decisão sobre tabela adicional.
- [ ] Valor monetário em centavos inteiros; proteger `public_token` aleatório; impor limites e rate limiting.
- [ ] Recorrência só após autorização ativa e comprovada; cancelamento e falhas visíveis ao doador.
- [ ] Valores reais apurados apenas quando `mode = real` + `status = confirmado`; conciliar extrato com provedor.
- [ ] Em `NODE_ENV=production`, mock/simulação **não existe**; sem credenciais válidas, mostrar “Doações em breve”.

## Infraestrutura e publicação (Sprint 6)

- [ ] HTTPS ativo, DNS/domínio e certificados válidos; nenhuma senha fixa em Docker Compose.
- [ ] `npm audit` revisado; sem vulnerabilidade crítica pendente; testes de autenticação, CSRF, RBAC e pagamentos passando.
- [ ] Backups com rotina aprovada, acesso restrito e **restauração testada**; dados reais fora de Git e PCs pessoais.
- [ ] Monitoramento de saúde/erros, alertas operacionais e contatos da ONG configurados.
- [ ] Plano de retorno (rollback), janelas de implantação, responsáveis e custo aprovados.
- [ ] Políticas e termos aprovados pela ONG/revisão jurídica; canal para titulares LGPD.
- [ ] Testes de prod **sem** uso de cartão/conta alheia ou credenciais de sandbox.

## Incidentes

1. Identificar, conter, preservar evidências e avisar responsável autorizado da ONG.
2. Revogar credenciais expostas imediatamente; apenas apagar o `.env` do Git não limpa histórico.
3. Avaliar se o incidente envolvendo dados pessoais acarreta risco/dano relevante e dever de comunicar à ANPD e titulares, com apoio jurídico; a regra geral da Resolução CD/ANPD 15/2024 prevê **3 dias úteis** para comunicações cabíveis.
4. Restaurar de backup confiável, corrigir causa, documentar o evento e revisar acesso.

Referência oficial: https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis (consultado em 28/10/2026).
