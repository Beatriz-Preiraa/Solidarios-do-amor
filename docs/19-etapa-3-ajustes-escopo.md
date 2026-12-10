# Etapa 3 — Ajuste aprovado de escopo

O CRM de doadores é **consulta e gestão**, sem cadastro manual. Ao implementar o pagamento (Etapa 4), o registro poderá ser criado/vinculado automaticamente quando o usuário preencher os dados mínimos do pedido de doação. **Não há pagamento real ou criação automática em produção nesta etapa.**

O consentimento para comunicações adicionais não se presume do ato de doar. Só se registra como concedido com autorização válida para finalidade específica; preferências podem ser revogadas.

Ficam fora do projeto: cadastro de famílias, entrega de benefícios, estoque de alimentos, roupas por tamanho e histórico dessas movimentações. O controle financeiro e sua trilha de auditoria permanecem no escopo.

Nenhuma alteração é aplicada ao GitHub ou ao banco pelo ZIP. Preserve `.git`, `.env`, `backend/uploads` e `node_modules` locais. 
