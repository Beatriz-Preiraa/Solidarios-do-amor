# Etapa 6 — Homologação, segurança e entrega

## Estado desta entrega

O pacote inclui código-fonte para CRM, campanha, operações financeiras manuais, voluntários e relatórios, mas **não é um produto homologado para operação real**. A integração com o provedor Pix (inclusive a recorrência), o envio de e-mail e as políticas oficiais dependem da ONG e de teste específico. Não processar pagamentos reais com esta versão.

## Roteiro de testes, para executar depois

1. Fazer backup do banco e preservar o diretório `backend/uploads`; nunca exportar dados pessoais para o GitHub.
2. Executar `npm test` no backend e `npm audit`; executar `npm run build` e `npm audit` no frontend, ou usar `scripts/testar-etapas.ps1`.
3. Aplicar migrações pendentes com o backend parado e inspecionar tabelas (`schema_migrations`, `finance_entries`). Não reaplicar migrations manualmente.
4. Confirmar ausência de `.env`/uploads/dumps/secrets no `git status` e no ZIP.
5. Testar login correto/incorreto, logout, expiração de sessão, CSRF, acesso sem login e diferenças entre admin/gestor/editor.
6. Testar CRUD de projetos, conteúdo, contatos, usuários, voluntários e campanhas; conferir situação de rascunho vs. publicação; usar somente registros fictícios.
7. Conferir que o **cadastro manual de doadores está desativado** e o CRM apenas consulta, edita e anonimiza; testar retenção de histórico financeiro ao anonimizar.
8. Testar que a página de doação apresenta **Doar uma vez** e **Doação recorrente**, mas ambas sem cobranças até homologação do provedor.
9. Conferir livro financeiro: lançamento pendente por padrão; nenhuma conciliação sem comprovante e autorização; anulação sem apagar registro; relatórios só de lançamentos conciliados.
10. Testar fotos: carregamento com `Cross-Origin-Resource-Policy: same-site`, upload autorizado, privacidade e remoção de publicação.
11. Revisar responsividade, acessibilidade, avisos legais, conteúdo institucional e autorizações de uso de marca/fotos.
12. Testar backups/restauração do MySQL e uploads; política de retenção, minimização e controles de acesso (LGPD).
13. **Somente após aprovação formal:** configurar provedor Pix, homologar webhook autenticação/idempotência/recorrência/cancelamentos, reconciliação e estorno; testar contas reais em ambiente controlado.
14. Submeter o repositório a revisão por outro integrante antes de merge; não publicar a branch principal sem homologação.

### Pendente de decisões da ONG

- Domínio, responsável institucional e canal de atendimento, avisos de privacidade e termos aprovados.
- Provedor de pagamento e suas regras para doação única e recorrência.
- Políticas de consentimento, finalidade e retenção de dados pessoais.
- Responsáveis pela conciliação financeira, categorias contábeis, documentos e veracidade dos números.
- Autorização para divulgar projetos, fotos, indicadores, depoimentos, rifas e arrecadações.

**Fora do escopo, por decisão do responsável:** estoque de alimentos e roupas; cadastro de famílias; registro de benefícios entregues e seus movimentos.
