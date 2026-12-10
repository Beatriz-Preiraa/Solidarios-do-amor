# Etapa 5 — Gestão interna e relatórios

Inclui campanhas em rascunho/ativas/encerradas, voluntários autorizados, livro de lançamentos manuais de entradas e saídas (bazar, rifa, despesa, doação externa, outros) e relatório administrativo de saldos conciliados.

**Controles**: somente admin/gestor acessam dados e registram lançamentos; operações exigem CSRF. Conciliação exige admin, comprovante, confirmação expressa e `ALLOW_FINANCE_RECONCILIATION=true`; padrão é **false**. Anulação preserva histórico. Nenhum valor de pagamentos Pix é presumido ou contabilizado pelo livro manual. A ONG é responsável pela revisão contábil e documental antes de usar os valores em relatórios oficiais.

Antes de aplicar `005_financas.sql`, fazer backup completo e conferir `004_crm_doadores.sql`. O painel é inicial e exige testes integrados com o MySQL e autorização da ONG para uso real.

Não foram implementados: estoque, famílias, benefícios entregues ou histórico dessas movimentações, conforme a decisão mais recente da equipe.
