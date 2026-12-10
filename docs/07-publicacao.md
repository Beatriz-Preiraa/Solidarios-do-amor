> **Atualização de arquitetura:** este documento registra decisões históricas de MySQL. A configuração implementada mais recente usa PostgreSQL no Supabase; consulte `../SUPABASE_SETUP.md` (ou `SUPABASE_SETUP.md` na raiz, conforme o local do arquivo).

# 07 — Publicação e operação real da ONG

**Objetivo:** transformar projeto acadêmico em sistema público, de forma controlada. **Nada nesta Etapa 0 é implantação automática.**

## 1. Responsabilidades a confirmar

| Papel | Atividades | Situação |
|---|---|---|
| Representante legal da ONG | Autorizar marca/site, titularidade, políticas, Pix real e publicação | A definir |
| Responsável administrativo da ONG | Informar conteúdo real, usuários, rotina de atualização | A definir |
| Responsável técnico da equipe | Deploy, logs, backups, correções, suporte e entrega | A definir |
| Responsável financeiro da ONG | Conta do provedor Pix e conciliação com extratos | A definir |
| Responsável por dados pessoais | Canal LGPD, retenção e resposta a incidentes | A definir |

## 2. Recursos e custos a aprovar

- Domínio institucional e renovação anual; DNS e e-mail do domínio.
- Hospedagem frontend + API e MySQL (com recursos e limites suficientes); separar produção e testes.
- HTTPS/certificado; backup automatizado e armazenamento externo controlado.
- Serviço de e-mail (SMTP/API) com envio autorizado, limites e proteção antispam.
- Provedor Pix escolhido formalmente; taxas Pix avulso e Pix Automático reais.
- Suporte/atualização após conclusão acadêmica, incluindo quem paga contas de infraestrutura.

**Estimativa de custos:** **não informada** pela ONG ou fornecedores. Preencher orçamento antes da contratação; não inventar preços nem prometer custo zero.

## 3. Checklist de homologação, antes de publicar

- [ ] Conteúdo oficial/contatos/CNPJ, logo, fotos, depoimentos e documentos verificados/autorizados.
- [ ] Textos de privacidade/termos revisados juridicamente e canal LGPD definido.
- [ ] Testes de acesso e permissões, CSRF, XSS, upload, APIs e recuperação de senha executados.
- [ ] Testes com dados fictícios; seed demo não executa em produção.
- [ ] HTTPS, variáveis de ambiente, logs minimizados e monitoramento configurados.
- [ ] Backups e **restauração** testados; procedimento de rollback documentado.
- [ ] Usuário admin da ONG criado por variáveis seguras, troca obrigatória de senha.
- [ ] Provedor Pix real, conta, webhooks, taxa, autorização recorrente e cancelamento homologados.
- [ ] ONG revisou o funcionamento e forneceu **autorização expressa** de publicação e de doações, quando aplicável.

## 4. Implantação sugerida

1. Preparar ambiente de homologação fora de produção com dados fictícios.
2. Revisar e testar migrations no banco de homologação; gerar backup antes de qualquer mudança produtiva.
3. Configurar domínio/DNS, SSL/TLS e variáveis de produção sem publicá-las no Git.
4. Publicar uma versão inicial **sem doações ativas** quando faltarem requisitos de pagamentos.
5. Aplicar migrations em janela acordada; testar saúde da API, login e principais páginas.
6. Ativar o Pix real apenas com conta autorizada, conciliação e testes completos.
7. Registrar aceite da ONG, responsáveis por suporte e periodicidade de backup.

## 5. Plano de retorno (rollback)

- Antes do deploy: snapshot/backup validado, versão/tag anterior e migrations documentadas.
- Em erro grave: desabilitar novas doações, manter aviso público correto, reverter versão da aplicação para a estável; **reverter banco somente mediante plano próprio** para evitar perda de doações.
- Comunicar a ONG, reconciliar pagamentos externos que ocorreram durante indisponibilidade e registrar incidente.

## 6. Manutenção após entrega

- A ONG recebe instrução para atualizar conteúdos, desativar usuários e consultar relatórios.
- Designar quem observa alertas, monitora pagamentos, renova serviços, restaura backup e corrige vulnerabilidades.
- Estabelecer canal de suporte e prazo de resposta **a negociar**.
- A entrega do TCC **não transfere automaticamente** a responsabilidade técnica/financeira à ONG sem aceite.
