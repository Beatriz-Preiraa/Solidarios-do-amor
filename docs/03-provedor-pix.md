# 03 — Escolha do provedor Pix (pesquisa; decisão PENDENTE)

**Consultas às fontes oficiais: 28/10/2026.** Para o projeto de ONG real, a conta de recebimento deverá ser autorizada pela organização. **A escolha está adiada para a fase final. Priorizar opções gratuitas para a ONG, verificando separadamente as taxas de recebimento e o custo de integração. Asaas é somente uma alternativa pesquisada, não uma decisão aprovada.** Não confundir assinatura recorrente com **Pix Automático**, que usa autorização bancária do pagador.

## 1. O que precisamos

1. Pix avulso com QR Code **dinâmico** e Pix Copia e Cola.
2. Pix **Automático** mensal com autorização, renovação e cancelamento claros para o doador; status da autorização separado do de cada cobrança.
3. Webhook verificável (notificação de evento), com proteção contra eventos duplicados e consulta independente de status na API.
4. Sandbox/ambiente de homologação para desenvolvimento sem dinheiro real; confirmar cobertura específica de Pix Automático nesse ambiente.
5. Taxas e **elegibilidade de conta da ONG** confirmadas em contrato antes de produção.

## 2. Comparativo

| Item | Mercado Pago | Asaas | Efí |
|---|---|---|---|
| Pix avulso, QR dinâmico | Sim, API de pagamentos Pix | Sim, cobrança Pix | Sim, API Pix |
| Ambiente de teste | Sim | Sim, conta Sandbox separada | Sim, ambiente de homologação |
| Webhooks | Sim (validar assinatura conforme integração) | Sim (token `asaas-access-token` quando configurado; eventos podem repetir) | Sim (API Pix: autenticação/certificado mTLS conforme rota) |
| Pix Automático propriamente dito | **Não confirmado** na documentação de Assinaturas consultada | **Sim, API Jornada 3, com autorização** | **Sim, endpoints de recorrência Pix Automático** |
| Criar parcelas mensais automaticamente | Assinaturas disponíveis; validar meio real da recorrência | Modo `SUBSCRIPTION` ou `MANUAL` | Fluxos de recorrência e cobrança via API |
| Cancelamento de autorização | Validar conforme solução efetivamente contratada | API e eventos de cancelamento disponíveis | Gerenciamento de recorrências na API |
| Sandbox gratuito para desenvolvimento | Credenciais e testes; verificar limitações | Conta Sandbox com testes sem movimentação real; confirmar cobertura para autorização automática | Homologação; verificar cobertura do fluxo de Pix Automático |
| Custo base recebido / contrato | Não fixar taxa sem proposta | Página padrão: Pix **R$ 0,99** por transação recebida nos 3 primeiros meses, depois **R$ 1,99**; pode variar | Página padrão: Pix API **1,19%** e Pix Automático **R$ 3,50 por Pix liquidado**; pode variar |
| Taxa adicional do Pix Automático | Não confirmado | Ajuda oficial: sem adicional além da taxa Pix padrão da conta | Taxa do Pix Automático conforme tabela oficial |
| Dificuldade para alunos | Média; Pix Automático requer validação adicional | **Baixa a média** (estimativa) | **Média a alta** (estimativa; certificados/mTLS) |
| Documentação | Ampla | Didática | Técnica e extensa |

**Importante:** a página de assinaturas do Mercado Pago menciona Pix entre meios de pagamento, mas isso **não comprova** a existência de Pix Automático bancário para esta integração. Não aprovar essa funcionalidade sem evidência documental específica. As dificuldades são avaliações de projeto, não rankings dos provedores.

## 3. Recomendação para deliberação

**Asaas (opção pesquisada, sem decisão)**: tem guia de Pix Automático, opção `SUBSCRIPTION` para gerar cobranças e ambiente Sandbox organizado. Recomendação condicionada a: elegibilidade da conta da ONG, permissões de Pix Automático em produção, simulação do fluxo de autorização, custos reais e aprovação institucional. **Se essas condições falharem, avaliar Efí.**

## 4. Fluxo seguro de doação

```mermaid
flowchart TD
    A[Visitante escolhe valor e modalidade] --> B{Ambiente e provedor validados?}
    B -->|Não| C[Doações em breve]
    B -->|Sim| D[Backend cria registro pendente]
    D --> E[Backend cria cobrança no provedor]
    E --> F[Mostra QR / dados mínimos ao doador]
    F --> G[Provedor envia webhook]
    G --> H[Verificar autenticidade e consultar API]
    H --> I{Pagamento realmente liquidado?}
    I -->|Não| J[Continuar pendente / tratar falha]
    I -->|Sim| K[Confirmar uma única vez]
    K --> L[Somar em arrecadação real se mode=real]
```

Para Pix mensal, o pagador primeiro autoriza a recorrência; cada mês é uma cobrança distinta. **Cancelar o plano impede novos débitos autorizados, mas não apaga pagamentos anteriores.**

## 5. Tarefas para decisão formal

- [ ] Representante da ONG confirma modalidade jurídica/conta e autorização para contrato.
- [ ] Confirmar **Pix Automático habilitado** na conta e seu sandbox real.
- [ ] Testar autorização ativa, recusada, cancelada, expirada, pagamento, webhook repetido e reembolso.
- [ ] Registrar taxas efetivas por escrito e avaliar custo em doações pequenas (ex.: R$ 20).
- [ ] Confirmar prazos, política de estorno, eventos, assinatura/token de webhook e suporte.
- [ ] Definir quem detém a conta, as chaves e o acesso de produção (sempre ONG/responsável autorizado).
- [ ] Equipe aprova provedor e registra data/justificativa. **Não habilitar produção nessa etapa.**

## 6. Fontes oficiais verificadas (28/10/2026)

- Asaas — Pix Automático: https://docs.asaas.com/docs/pix-automatico
- Asaas — eventos e autenticação de webhook: https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico
- Asaas — Sandbox e limitações: https://docs.asaas.com/docs/sandbox
- Asaas — tabela de preços: https://www.asaas.com/precos-e-taxas
- Asaas — tarifa Pix Automático: https://central.ajuda.asaas.com/hc/pt-br/articles/41912520942235-Quais-s%C3%A3o-as-taxas-do-Pix-Autom%C3%A1tico-no-Asaas
- Efí — Pix Automático: https://dev.efipay.com.br/docs/api-pix/pix-automatico/
- Efí — tarifa publicada: https://sejaefi.com.br/tarifas
- Efí — webhook/API Pix: https://dev.efipay.com.br/docs/api-pix/webhooks/
- Mercado Pago — Pix: https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/payment-integration/websites/pix
- Mercado Pago — assinatura: https://www.mercadopago.com.br/developers/pt/docs/subscriptions/overview
- Mercado Pago — Webhook: https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/notifications/webhooks

**Tarifas e recursos podem mudar.** Revisar os links e as condições da conta antes de contratar/homologar.
