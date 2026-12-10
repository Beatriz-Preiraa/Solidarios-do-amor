# 04 — Requisitos, perfis, casos de uso e histórias

## 1. Requisitos funcionais (RF)

| ID | Requisito e condição de aceite resumida | Etapa |
|---|---|---|
| RF01 | Exibir site institucional, navegação e informações autorizadas da ONG | 1–2 |
| RF02 | Listar projetos e detalhes, sem dados fictícios publicados como reais | 2 |
| RF03 | Publicar blog categorizado com conteúdo sanitizado | 2–3 |
| RF04 | Receber formulário de contato validado com proteção anti-spam | 2 |
| RF05 | Criar conta admin inicial com troca de senha obrigatória | 1 |
| RF06 | Login/logout seguro e perfis `admin`, `gestor`, `editor` | 1 |
| RF07 | Recuperação de senha por e-mail com token de uso único | 1 (fundação) / 3 (interface completa) |
| RF08 | Disparar e-mails automáticos de contato/agradecimento sem revelar dados a terceiros | 2–4 |
| RF09 | Gerenciar usuários, permissões e contas desativadas | 3 |
| RF10 | Gerenciar doadores e histórico, incluindo anonimização legalmente permitida | 3–4 |
| RF11 | Criar/editar posts, projetos, equipe, parceiros, depoimentos e indicadores | 3 |
| RF12 | Publicar depoimentos apenas mediante autorização verificável | 2–3 |
| RF13 | Enviar e acompanhar pedido de voluntariado com acesso restrito | 5 |
| RF14 | Criar doação única Pix, com QR dinâmico e código copia-e-cola | 4 |
| RF15 | Registrar e consultar status via token público aleatório, sem expor ID sequencial | 4 |
| RF16 | Processar webhook autêntico sem duplicidade e confirmar somente pagamento liquidado | 4 |
| RF17 | Permitir **doação mensal via Pix Automático** autorizada, com cancelamento | 4, condicionado a provedor |
| RF18 | Mostrar doações reais confirmadas separadas das simulações | 4–5 |
| RF19 | Gerenciar campanhas, metas e projetos vinculados | 5 |
| RF20 | Disponibilizar documentos de transparência autorizados e relatórios exportáveis | 5 |
| RF21 | Permitir solicitar direitos LGPD e registrar base legal/consentimento quando aplicável | 2–5 |
| RF22 | Exibir “Dados em atualização” quando faltarem dados reais | 2–6 |
| RF23 | Em produção, exibir “Doações em breve” até a aprovação do Pix real | 4–6 |
| RF24 | Disponibilizar política de privacidade/termos aprovados e contato institucional | 2/6 |
| RF25 | Testar e homologar publicação, com autorização formal da ONG | 6 |

## 2. Requisitos não funcionais (RNF)

| ID | Regra e verificação |
|---|---|
| RNF01 | Design mobile-first e navegação por teclado; contraste, textos alternativos e rótulos acessíveis (WCAG AA como referência) |
| RNF02 | HTTPS e cookies `Secure`/`httpOnly`/`SameSite` em produção |
| RNF03 | Senhas com bcrypt/argon2, validação, bloqueio de tentativas e recuperação segura |
| RNF04 | SQL parametrizado/ORM, proteção contra XSS, CSRF e uploads maliciosos |
| RNF05 | API com logs mínimos, sem segredos e sem dados pessoais desnecessários |
| RNF06 | Segregação entre sandbox/desenvolvimento e produção para banco, chaves, URLs e webhooks |
| RNF07 | Webhooks autenticados, idempotentes e reconciliados com provedor; sem contagem duplicada |
| RNF08 | LGPD: minimização, base legal, transparência, retenção e resposta a titulares |
| RNF09 | Backups com periodicidade definida e **teste de restauração**, sem cópia não autorizada de dados reais |
| RNF10 | Falhas e manutenção: logs, monitoramento, contato de suporte, procedimento de rollback |
| RNF11 | Carregamento razoável em celular, imagens otimizadas e consultas paginadas |
| RNF12 | Testes automatizados para login, permissões, doações e endpoints críticos |
| RNF13 | Configurações sensíveis por variáveis de ambiente; segredos fora do Git |
| RNF14 | Custo de hospedagem/serviços aprovado pela ONG antes da publicação |
| RNF15 | Painel com acesso individual auditável, mínimo privilégio e revogação de contas |
| RNF16 | Não iniciar API produtiva sem segredo JWT, banco, origem de frontend e parâmetros exigidos |

## 3. Matriz de permissões

| Ação | admin | gestor | editor |
|---|:---:|:---:|:---:|
| Consultar painel geral | Sim | Sim | Parcial |
| Cadastrar/desativar usuários e atribuir perfil | Sim | Não | Não |
| Alterar configurações críticas/conta Pix | Sim*, com autorização da ONG | Não | Não |
| Gerenciar doadores, mensagens e voluntários | Sim | Sim | Não |
| Exportar dados pessoais ou atender pedido LGPD | Sim* | Somente quando autorizado | Não |
| Publicar blog/projetos/conteúdo institucional | Sim | Consulta | Sim |
| Gerenciar documentos de transparência/indicadores | Sim | Sim | Consulta |
| Consultar doações e relatórios financeiros | Sim | Sim | Não |

*Operações sensíveis exigem aprovação institucional, registro da ação e acesso mínimo, não apenas uma permissão técnica.*

## 4. Diagrama de casos de uso (representação Mermaid)

O Mermaid não possui um tipo nativo de diagrama UML de casos de uso; este **fluxograma** mostra os atores e as ações relevantes, equivalentes para planejamento.

```mermaid
flowchart LR
    V[Visitante] --> U1([Ver site, blog e projetos])
    V --> U2([Enviar contato])
    D[Doador] --> U3([Doar via Pix único])
    D --> U4([Autorizar / cancelar Pix mensal])
    D --> U5([Consultar status público])
    W[Voluntário] --> U6([Candidatar-se como voluntário])
    A[Admin] --> U7([Gerenciar usuários e configurações])
    G[Gestor] --> U8([Gerenciar doadores e relatórios])
    E[Editor] --> U9([Publicar conteúdo autorizado])
    U3 --> P[(Provedor Pix)]
    U4 --> P
    U7 --> B[(API e banco)]
    U8 --> B
    U9 --> B
```

## 5. Histórias de usuário (5)

**HU01 — Visitante.** Como visitante, quero conhecer projetos e resultados para decidir como ajudar. **Aceite:** páginas navegáveis em celular; informações reais autorizadas; indicadores ausentes mostram “Dados em atualização”; links funcionais.

**HU02 — Doador avulso.** Como doador, quero escolher um valor e pagar por Pix para apoiar um projeto. **Aceite:** backend valida valor, QR dinâmico exibido em sandbox; confirmação somente via API/webhook validado; status público não exibe dados pessoais; produção sem credenciais não oferece simulação.

**HU03 — Doador recorrente.** Como doador, quero autorizar e cancelar uma doação mensal para controlar meus pagamentos. **Aceite:** autorização explícita no provedor elegível; status separado para autorização e cobrança; cancelar impede próximos débitos sem apagar histórico; avisos de falha e cancelamento claros.

**HU04 — Voluntário.** Como candidato a voluntário, quero enviar meus dados e obter confirmação. **Aceite:** campos mínimos, validação e informação de privacidade; registro protegido por perfil; sem exposição pública.

**HU05 — Administrador.** Como administrador, quero acessar painel seguro para gerir usuários, conteúdo e dados autorizados. **Aceite:** login, troca de senha inicial, perfis, bloqueio de tentativas e logs sem segredos; operações de risco com confirmação.

## 6. Critério geral de qualidade

Toda função só é “concluída” quando tiver roteiro de teste, tratamento de erros, documentação e revisão de segurança. O MER é **planejamento**, não comprovação de implementação.
