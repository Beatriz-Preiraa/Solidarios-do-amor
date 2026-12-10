# 05 — Backlog por sprint, riscos e dependências

**Método:** 1 sprint por etapa (1–6), com validações intermediárias; duração sugerida **2 semanas por sprint** e reserva de **2 semanas** para homologação, correções, banca e dependências da ONG. Total de planejamento: aproximadamente 14 semanas, ajustável ao calendário acadêmico. Não prometer produção se decisões externas atrasarem.

| Sprint | Entregas principais | Critério de aceite / dependência |
|---|---|---|
| 1 — Fundamentos | npm/README, Sequelize v6 migrations das 19 tabelas, seed base/demo separados, login com perfis, recuperação de senha, layout e testes | Instalação do zero, testes, token seguro; sem dados reais no seed |
| 2 — Site público | Home, Sobre, Projetos, Blog, Contato, Política e Termos, indicadores reais, autorização de imagens, endpoints públicos e e-mails de contato | Conteúdo da ONG autorizado; dados ausentes indicados; formulários validados |
| 3 — Painel/CRM | Gestão de usuários, doadores, contatos, posts, projetos, equipe, parceiros, depoimentos, permissões e anonimização | Permissões testadas, uploads seguros, trilha mínima de ações |
| 4 — Pix no sandbox | Escolher/contratar provedor em nome da ONG, Pix único, QR, webhook autêntico/idempotente, doação mensal autorizada/cancelada, e-mail de confirmação | Sandbox validado, **nunca** arrecadação simulada exibida como real; definir tabela de eventos antes de programar |
| 5 — Campanhas e transparência | Campanhas/metas, voluntariado, documentos públicos autorizados, indicadores, relatórios/CSV seguro | Dados só publicados com fontes; nenhum dado pessoal em endpoint público |
| 6 — Homologação e entrega | Testes fim a fim, carga básica, `npm audit`, backup/restore, domínio/DNS, HTTPS, publicação, retorno/rollback, monitoramento, manual e treinamento | **Aprovação escrita da ONG**; Pix real apenas após homologação; orçamento e suporte definidos |

## Prioridade e capacidade

- **MVP crítico:** conteúdo institucional validado, segurança, contato, login/painel mínimo, publicação segura. Não publicar Pix real se faltar homologação.
- **Mais arriscado:** Pix Automático pode depender de elegibilidade, custos e testes externos; separar suas tarefas desde a Sprint 1 e revisar semanalmente.
- **Para reduzir risco de prazo:** caso a automação de Pix recorrente não esteja aprovada, não criar recorrência manual enganosa como substituta. Registrar impedimento e pedir nova decisão formal da ONG/equipe.
- **Definição de pronto:** código testado, revisão de colega, documentação atualizada, sem dados reais de terceiros em Git e aprovação do responsável da ONG quando público.

## Matriz de riscos (probabilidade/impacto qualitativos)

| Risco | Prob. / Impacto | Mitigação e responsável sugerido |
|---|---|---|
| Pix Automático não habilitado / caro | Alta / Alta | Confirmação de elegibilidade e proposta por escrito já na Etapa 0 — responsável ONG + integração |
| Webhook duplicado ou fora de ordem | Média / Alta | Autenticidade, IDs de evento, idempotência e consulta de status — backend |
| Doação fictícia contada como real | Média / Alta | Segregação demo/real, testes automatizados, conciliação — backend + tesouraria |
| Dados pessoais ou segredos expostos | Média / Muito alta | `.gitignore`, RBAC, revisão de PR, LGPD, logs mínimos — todos |
| Foto/depoimento sem autorização | Média / Alta | Recolher autorização, impedir publicação sem registro — editor + ONG |
| Falha em hospedagem, banco e backup | Média / Alta | Backup externo criptografado, teste de restauração, monitoramento, rollback — infraestrutura |
| Custos recorrentes não assumidos | Média / Alta | Planilha de custos e responsável de pagamento antes de publicar — ONG |
| Prazo acadêmico curto | Alta / Média | Prioridade MVP, tarefas pequenas, limite de escopo, validação semanal — equipe |
| Ausência de responsável pela operação | Média / Alta | Nomear admin da ONG, treinamento, manual, rota de suporte — ONG + equipe |
| E-mail de redefinição não entregue | Média / Média | Provedor e domínio verificados, testes e limitações — backend |
| Incidente de segurança em produção | Média / Muito alta | Plano de resposta, registro de incidentes, avaliação legal e comunicação adequada — ONG |

## Dependências e responsáveis (definir nomes em reunião)

| Dependência | Necessária até | Dono |
|---|---|---|
| Logo, textos e documentos com permissão | Sprint 2 | ONG + editor |
| CNPJ/conta e elegibilidade do Pix | Antes da Sprint 4 | ONG + gestor financeiro |
| Revisão LGPD e políticas | Antes da publicação | Responsável legal + ONG |
| Domínio/hospedagem e orçamento | Início da Sprint 6 | ONG + infraestrutura |
| Aprovação final da publicação | Fim da Sprint 6 | Representante autorizado da ONG |

**Se a ONG não fornecer dados ou autorização:** não completar com informações inventadas; mostrar “Dados em atualização” ou deixar funcionalidade desabilitada. O calendário real pode ser mais longo que o semestre.
