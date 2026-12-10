# Etapa 4 — Doações: interface e preparação (não homologada)

**Decisão da equipe:** a pessoa visitante deverá escolher **Doar uma vez** ou **Doação recorrente**. O CRM não possui cadastro manual de doadores. O registro será criado/vinculado pelo servidor apenas no fluxo de pagamento homologado, com dados mínimos, finalidade e políticas de retenção aprovadas.

**Limite intencional desta entrega:** apenas a tela de escolha e o modelo de dados preparatório de `donations` e `donation_subscriptions`. Não existem cobranças Pix, assinaturas financeiras, QR Codes nem webhooks reais. `Doações em breve` continua sendo o estado público correto. Não afirmar que essa etapa já arrecada valores.

Para implementar o provedor no futuro: definir o provedor com a ONG; validar o CNPJ/conta da ONG; homologar pagamentos unitários e recorrência reais conforme regras do provedor; guardar tokens apenas no backend; validar autenticação de webhooks, idempotência, reconciliação de valores e reversões; permitir cancelamento recorrente; separar `mode=demo` de `mode=real`. Somente eventos confirmados e conciliados poderão alterar o estado `confirmado` e os indicadores públicos.

**Não ativar Pix nem recorrência por variáveis de ambiente ou alterações manuais ao banco.** Essa integração exige implementação posterior e homologação.
