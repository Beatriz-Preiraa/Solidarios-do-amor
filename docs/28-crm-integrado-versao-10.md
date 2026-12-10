# Versão 10 — CRM integrado: Solidários do Amor

**Data:** 30/10/2026. **Estado:** implementação de desenvolvimento, ainda não homologada com a ONG nem testada contra um MySQL real neste ambiente.

## Navegação administrativa

- `/admin`: remove os atalhos independentes **Doadores** e **Mensagens de contato**. Os dados anteriores não foram excluídos do banco; a rota de mensagens foi retirada da interface.
- `/admin/crm/resumo`: nova entrada principal do CRM integrado.
- `/admin/crm/cadastros`: pessoas físicas/empresas, parceiros, patrocinadores, fornecedores, beneficiários e doadores de itens. Os doadores financeiros do sistema anterior continuam disponíveis na consulta interna do CRM, sem cadastro manual de doador financeiro.
- `/admin/crm/atividades`: promessas de doação, recorrências (controle de compromisso, sem cobrança automática), atendimento social, parcerias, rifas/eventos e serviços voluntários.
- `/admin/crm/estoque`: catálogo de produtos e saldo calculado pelos movimentos.
- `/admin/crm/entradas`: doações materiais com origem, doador, quantidade, lote, validade, condição, tamanho, projeto e referência de comprovante.
- `/admin/crm/entregas`: saídas de estoque com validação de saldo em transação, data, projeto, local, voluntário, beneficiário, número de pessoas e referências de evidência/autorização.
- `/admin/crm/auditoria`: quem criou/alterou registros nos novos módulos e alterações financeiras.
- `/admin/operacoes/financeiro`: livro de lançamentos manuais (entradas e saídas), com projeto, categoria, campanha, origem, fornecedor, método de pagamento e referências documentais.
- `/admin/operacoes/relatorios`: resumo do livro financeiro manual e exportação CSV.

## WhatsApp

O atalho consulta `/api/v1/admin/whatsapp`, que utiliza o campo **Telefone institucional** em `Admin > Conteúdo`. Ele só gera `https://wa.me/...` quando o número brasileiro foi cadastrado e validado em formato. Nenhum número foi inventado. **A ONG precisa confirmar que esse telefone também atende pelo WhatsApp.** Não são enviadas mensagens automaticamente.

## Segurança e regras de negócio

- Novas mutações usam sessão autenticada, perfis autorizados e token CSRF.
- Perfis: `admin` (administrador), `gestor` (diretoria), `editor`, `financeiro`, `estoque` e `voluntariado`. As permissões dos módulos já existentes continuam com suas regras anteriores.
- Novos registros de pessoas atendidas exigem referência da base legal; autorização de contato por WhatsApp exige referência documental.
- Registros de atividades de tipo **promessa** e **recorrência** **não** contam como receita recebida.
- Lançamentos financeiros manuais começam **pendentes**. Somente lançamentos **conciliados** integram o saldo manual. Pix confirmado é exibido separadamente, sem somar automaticamente valores possivelmente duplicados.
- Despesas a partir de **R$ 1.000,00** (configurável com `FINANCE_APPROVAL_THRESHOLD_CENTS`) precisam da aprovação de outro administrador, antes de conciliação.
- Conciliação manual ainda depende de a ONG habilitar `ALLOW_FINANCE_RECONCILIATION=true` e verificar a prova no banco. Não há conciliação bancária automática.
- Saída de estoque impede saldo total negativo com bloqueio da linha do produto durante a transação. A gestão avançada **por lote e validade**, incluindo FIFO, ainda requer aperfeiçoamento.
- Histórico de auditoria abrange os **novos módulos** e os novos registros financeiros, não todas as alterações do sistema legado.
- Dados de beneficiários e voluntários não devem conter informações sensíveis em campos livres. Validar a LGPD e os prazos de retenção com a ONG antes do uso real.

## Relatórios nesta versão

- Total de cadastros operacionais; famílias/beneficiários; doadores Pix, recentes e inativos.
- Lançamentos financeiros manuais conciliados por mês, projeto e categoria.
- Saldo manual, somas de entradas/saídas e Pix confirmado como número separado.
- Compromissos financeiros ainda não recebidos.
- Estoque por item, estoque mínimo e alertas de entradas com lote próximo do vencimento (conferir consumo real).
- Entregas e pessoas alcançadas por projeto; horas de voluntariado concluído.
- CSV financeiro (até 10.000 registros). Exportação do banco completo e backups seguem o procedimento do projeto existente.

## Funcionalidades que ainda exigem outra etapa/homologação

- Integração real de Pix e webhook, confirmação bancária, conciliação automática e cobrança recorrente.
- Anexar fisicamente PDF, notas fiscais, comprovantes e fotos à aplicação; esta versão guarda **referências** aos documentos, não os arquivos.
- Controle rigoroso por lote/validade e rastreamento de saídas de lotes específicos.
- Aprovação institucional para transparência pública e publicação dos indicadores.
- Cálculo contábil completo, histórico imutável de cada campo e conformidade LGPD auditada.
- Relatórios específicos de custo médio por lanche/cesta/enxoval: dependem de custo por item associado à entrega; o projeto registra despesas e quantidades, mas não calcula automaticamente custeio por unidade.
- Testes de integração com MySQL e homologação com usuários reais da ONG.

## Atualizar o projeto no Windows

1. **Faça backup** da pasta do projeto e do banco MySQL antes da substituição.
2. Use a pasta `Projeto_Solidarios_do_Amor` do ZIP v10. É um ZIP **completo**, não apenas as alterações; não crie um segundo diretório de projeto dentro do antigo.
3. Em `backend`, confirme o arquivo de configuração local; execute `npm ci`, `npm run migrate`, `npm test` e `npm run dev` (em terminal distinto).
4. Em `frontend`, execute `npm ci` e `npm run dev`.
5. Entre em `http://localhost:5173/admin/login` e abra **CRM integrado** no painel.
6. Vá a **Conteúdo** e configure o número institucional confirmado pela ONG para ativar o WhatsApp.
7. Faça uma validação fictícia de cada módulo antes de cadastrar dados pessoais reais.

**Não habilite transações financeiras reais nem compartilhe a pasta `.env` sem revisar credenciais.**
