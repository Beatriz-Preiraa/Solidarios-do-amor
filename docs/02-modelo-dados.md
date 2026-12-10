> **Atualização de arquitetura:** este documento registra decisões históricas de MySQL. A configuração implementada mais recente usa PostgreSQL no Supabase; consulte `../SUPABASE_SETUP.md` (ou `SUPABASE_SETUP.md` na raiz, conforme o local do arquivo).

# Modelo Entidade-Relacionamento (MER) — Etapa 0 consolidada

**Projeto:** Solidários do Amor (ONG real; publicação prevista)  
**Situação:** MER de 19 tabelas aprovado como **base** pela equipe; adequações de operação real registradas; novas tabelas exigem aprovação. Não é código executável nem cria tabelas.  
**Banco previsto:** MySQL  
**ORM aprovado:** Sequelize v6 (JavaScript)  
**Atualização:** 28/10/2026 — adaptação para ONG real, bloqueio de login e autorização de Pix Automático

## 1. Para que serve

O MER mostra **o que o banco guardará** e **como as tabelas se relacionam**.

- **PK** (*primary key*, chave primária): identifica cada registro, como `donations.id`.
- **FK** (*foreign key*, chave estrangeira): conecta uma tabela à outra, como `donations.donor_id`.
- **UK** (*unique key*, único): impede a repetição de determinado valor, como `users.email`.
- **0..1**: vínculo opcional; **1**: obrigatório; **0..N**: zero ou vários registros.
- No Mermaid, **as chaves FK aparecem mesmo nos campos opcionais**: os campos opcionais são listados abaixo.

## 2. Diagrama completo em Mermaid

Este diagrama também está disponível no arquivo `docs/02-mer.mmd`.

```mermaid
erDiagram
    roles ||--o{ users : possui
    users ||--o{ password_reset_tokens : solicita
    users ||--o{ posts : escreve
    users o|--o{ documents : envia
    users o|--o{ site_settings : atualiza
    projects o|--o{ campaigns : agrupa
    projects o|--o{ volunteers : recebe
    projects o|--o{ donations : recebe
    projects o|--o{ donation_subscriptions : recebe
    projects o|--o{ documents : documenta
    projects o|--o{ impact_indicators : mede
    campaigns o|--o{ donations : recebe
    campaigns o|--o{ donation_subscriptions : recebe
    donors o|--o{ donations : realiza
    donors ||--o{ donation_subscriptions : assina
    donation_subscriptions o|--o{ donations : gera
    categories ||--o{ posts : classifica
    donors o|--o{ consent_records : consente
    volunteers o|--o{ consent_records : consente
    contact_messages o|--o{ consent_records : consente
    testimonials o|--o{ consent_records : autoriza

    roles {
        int id PK
        string name
        string slug UK
        datetime created_at
    }
    users {
        int id PK
        int role_id FK
        string name
        string email UK
        string password_hash
        boolean active
        boolean must_change_password
        int failed_login_attempts
        datetime locked_until
        datetime created_at
        datetime updated_at
    }
    password_reset_tokens {
        int id PK
        int user_id FK
        string token_hash UK
        datetime expires_at
        datetime used_at
        datetime created_at
    }
    donors {
        int id PK
        string name
        string email
        string phone
        datetime anonymized_at
        datetime created_at
        datetime updated_at
    }
    donations {
        int id PK
        int donor_id FK
        int project_id FK
        int campaign_id FK
        int subscription_id FK
        int amount_cents
        string status
        string mode
        string provider
        string provider_charge_id UK
        string public_token UK
        datetime expires_at
        datetime paid_at
        datetime created_at
        datetime updated_at
    }
    donation_subscriptions {
        int id PK
        int donor_id FK
        int project_id FK
        int campaign_id FK
        int amount_cents
        string status
        string mode
        string provider
        string provider_subscription_id UK
        string provider_authorization_id UK
        datetime authorized_at
        datetime next_charge_at
        datetime started_at
        datetime canceled_at
        datetime created_at
        datetime updated_at
    }
    projects {
        int id PK
        string title
        string slug UK
        text description
        string status
        datetime created_at
        datetime updated_at
    }
    campaigns {
        int id PK
        int project_id FK
        string title
        string slug UK
        text description
        int goal_cents
        string status
        datetime starts_at
        datetime ends_at
        datetime created_at
        datetime updated_at
    }
    volunteers {
        int id PK
        int project_id FK
        string name
        string email
        string phone
        string availability
        string status
        datetime created_at
        datetime updated_at
    }
    categories {
        int id PK
        string name
        string slug UK
        datetime created_at
    }
    posts {
        int id PK
        int category_id FK
        int author_id FK
        string title
        string slug UK
        text body
        string status
        datetime published_at
        datetime created_at
        datetime updated_at
    }
    documents {
        int id PK
        int project_id FK
        int uploaded_by FK
        string title
        string file_path
        string period
        boolean is_public
        datetime created_at
        datetime updated_at
    }
    contact_messages {
        int id PK
        string name
        string email
        string subject
        text message
        string status
        datetime created_at
    }
    site_settings {
        int id PK
        int updated_by FK
        string setting_key UK
        text setting_value
        datetime updated_at
    }
    impact_indicators {
        int id PK
        int project_id FK
        string name
        decimal value
        string unit
        string period
        datetime verified_at
        datetime created_at
        datetime updated_at
    }
    testimonials {
        int id PK
        string author_name
        text quote
        boolean authorized
        datetime authorized_at
        string authorization_reference
        boolean is_public
        datetime created_at
        datetime updated_at
    }
    team_members {
        int id PK
        string name
        string position
        text bio
        string photo_path
        int display_order
        boolean active
        datetime created_at
        datetime updated_at
    }
    partners {
        int id PK
        string name
        string logo_path
        string website_url
        boolean active
        datetime created_at
        datetime updated_at
    }
    consent_records {
        int id PK
        int donor_id FK
        int volunteer_id FK
        int contact_message_id FK
        int testimonial_id FK
        string purpose
        string text_version
        text consent_text
        datetime granted_at
        datetime revoked_at
        datetime created_at
    }
```

## 3. O que cada grupo representa

| Grupo | Tabelas | Para que servem |
|---|---|---|
| Acesso | `roles`, `users`, `password_reset_tokens` | Perfis de acesso, usuários do painel e recuperação de senha. |
| Doações | `donors`, `donations`, `donation_subscriptions` | Cadastro de doadores, cobranças Pix e planos mensais. |
| Projetos | `projects`, `campaigns`, `volunteers` | Projetos sociais, campanhas e inscrições de voluntários. |
| Conteúdo | `categories`, `posts`, `testimonials`, `team_members`, `partners` | Blog, depoimentos autorizados, equipe e parceiros. |
| Transparência | `documents`, `impact_indicators` | Documentos públicos e indicadores de impacto. |
| Comunicação | `contact_messages`, `site_settings`, `consent_records` | Fale conosco, configurações e registro de consentimento. |

**Total: 19 tabelas.** As **17 solicitadas no roteiro** estão presentes; acrescentamos **2 estritamente necessárias** às funcionalidades que a equipe aprovou: `password_reset_tokens` (recuperação de senha) e `donation_subscriptions` (doação mensal).

## 4. Relações mais importantes, explicadas

1. Um `role` pode ser usado por vários `users`; cada usuário administrativo terá **um** perfil: `admin`, `gestor` ou `editor`.
2. Um `user` pode solicitar vários tokens de recuperação de senha; cada token pertence a **um** usuário.
3. Um `donor` pode fazer muitas `donations`, mas `donations.donor_id` é **opcional**, para doação anônima.
4. Cada `donation_subscription` pertence a **um** doador e pode gerar **várias** doações mensais (`donations.subscription_id`).
5. Uma `campaign` pode pertencer a um `project`; uma doação pode apontar para um projeto ou campanha, ou nenhum. **Se ambos forem preenchidos, precisam ser compatíveis.**
6. Um `post` pertence a uma `category` e tem um `author` (`users`).
7. O registro em `consent_records` identifica o titular por **uma** das relações opcionais (`donor_id`, `volunteer_id`, `contact_message_id` ou `testimonial_id`). A regra de negócio exigirá **exatamente uma** preenchida por registro.
8. `testimonials.authorized` é obrigatório e começa `false`. Só pode publicar depoimento com autorização válida e registrada. Uma autorização retirada impede manter o depoimento publicado.

## 5. Campos e regras obrigatórias

### 5.1 `donations` — atenção especial

| Campo | Tipo sugerido | Regra |
|---|---|---|
| `id` | `INT` | PK, identificador interno; não expor no link público. |
| `amount_cents` | `INT` | Valor em **centavos**, maior que zero. Ex.: R$ 25,00 → `2500`. |
| `status` | `VARCHAR/ENUM` | Valores permitidos: `pendente`, `confirmado`, `expirado`, `cancelado`. |
| `mode` | `VARCHAR/ENUM` | `demo` ou `real`. |
| `provider` | `VARCHAR` | Nome do provedor ou `simulador` em demonstração. |
| `provider_charge_id` | `VARCHAR` | **Único**, pode ser `NULL` enquanto não houver cobrança externa. |
| `public_token` | `VARCHAR` | **Único**, aleatório e difícil de adivinhar; consulta pública sem ID sequencial. |
| `expires_at` | `DATETIME` | Prazo da cobrança; pode ser `NULL` até a cobrança ser criada. |
| `paid_at` | `DATETIME` | Preenchido somente se o pagamento for efetivamente confirmado. |
| `donor_id` | `INT` | FK opcional para `donors`. |
| `project_id` | `INT` | FK opcional para `projects`. |
| `campaign_id` | `INT` | FK opcional para `campaigns`. |
| `subscription_id` | `INT` | FK opcional para `donation_subscriptions`; identifica mensalidade. |
| `created_at`, `updated_at` | `DATETIME` | Datas de criação e atualização. |

O `mode` da doação é **definido pelo servidor**. Um status recebido do navegador não prova pagamento: a confirmação real depende da validação do provedor e de seu webhook. **Totais reais somam somente `mode = real` e `status = confirmado`.** Simulações ficam em totais separados e identificados como demonstração. Em produção, doações reais só serão processadas após homologação e autorização da ONG. Ambiente de desenvolvimento usa apenas dados fictícios e pagamento de teste.

### 5.2 `users`

- `active` (**BOOLEAN**, obrigatório): permite desativar um acesso sem apagar histórico.
- `must_change_password` (**BOOLEAN**, obrigatório): o administrador inicial criado pelo `seed:base` precisa trocar a senha no primeiro acesso.
- `password_hash`: guarda o **hash** da senha, nunca a senha em texto simples.
- `role_id`: FK obrigatória para um perfil cadastrado.

### 5.3 Recuperação de senha

- `password_reset_tokens.token_hash`: armazenar **somente o hash do token**, não o link/token original.
- `expires_at` limita sua validade; `used_at` impede reutilização.
- Ao solicitar recuperação, o sistema não deve revelar se o e-mail está cadastrado.
- E-mails automáticos de agradecimento e contato poderão usar um serviço do backend; **não precisam de uma tabela nova para serem enviados**. Um registro de envio poderá ser avaliado depois, se houver necessidade.

### 5.4 Doações recorrentes

- `donation_subscriptions` guarda também o identificador da autorização do pagador (`provider_authorization_id`) e a data de aceite (`authorized_at`) e guarda o plano aprovado pelo doador (`donor_id`, `amount_cents`, `status`, `provider`, `provider_subscription_id`, `next_charge_at`, `canceled_at` etc.).
- `donations.subscription_id` liga cada cobrança mensal ao plano, sem confundir **assinatura** com **pagamento confirmado**.
- O status do plano e o status de cada pagamento são independentes; cancelar um plano não apaga as doações anteriores.
- A cobrança automática verdadeira e seu cancelamento dependerão dos **recursos oficiais do provedor Pix que ainda será escolhido**. O banco está planejado, mas a viabilidade técnica ainda precisa ser confirmada no Passo 5.

### 5.5 LGPD, consentimento e autorização de depoimento

- `consent_records` guarda: **quem** aceitou (uma FK para o titular), **para qual finalidade** (`purpose`), **qual texto e versão** (`consent_text`, `text_version`), **quando** (`granted_at`) e **se revogou** (`revoked_at`).
- O registro de consentimento é criado **quando o consentimento for a base adequada**; não se deve tratar todo uso de dados como se dependesse obrigatoriamente de consentimento.
- `testimonials.authorized` é obrigatório; se for `true`, `authorized_at` também deve estar preenchido e a autorização deve poder ser demonstrada.
- Dados pessoais e autorização nunca são exibidos livremente no painel público.

### 5.6 Anonimização sem perder o histórico financeiro

- Ao atender um pedido de anonimização elegível, limpar ou substituir os dados identificáveis de `donors` (`name`, `email`, `phone`) e preencher `anonymized_at`, **preservando o `id` e os registros de `donations`**.
- Se necessário para a finalidade, mostrar apenas “Doador anônimo” na interface, sem publicar identificadores pessoais.
- Antes de apagar dados, verificar obrigação legal de guarda, necessidade de comprovantes e eventual histórico em backups ou provedores externos. A equipe deve definir política de retenção com orientação adequada.
- Não colocar nome/e-mail do doador em `donations.provider_charge_id` ou no `public_token`.

### 5.7 Valores financeiros e dados de demonstração

- Valores de doações e metas usam `INT` em **centavos** (`amount_cents`, `goal_cents`), nunca `FLOAT`.
- `impact_indicators.value` usa `DECIMAL` quando há indicador real; valores inexistentes ficam `NULL` e a interface mostra **“Dados em atualização”**.
- Nada de dados fictícios apresentados como verdadeiros; exemplos pertencem a uma massa separada identificada **“Dados de demonstração”**.

## 6. Nulidade, unicidade e proteção dos dados

- **FKs opcionais:** `donations.donor_id`, `project_id`, `campaign_id`, `subscription_id`; `donation_subscriptions.project_id`, `campaign_id`; `campaigns.project_id`; `volunteers.project_id`; `documents.project_id`, `uploaded_by`; `impact_indicators.project_id`; `site_settings.updated_by` e as quatro FKs de `consent_records`.
- **Valores únicos:** `roles.slug`, `users.email`, `password_reset_tokens.token_hash`, `donations.public_token`, `donations.provider_charge_id`, `donation_subscriptions.provider_subscription_id`, `projects.slug`, `campaigns.slug`, `categories.slug`, `posts.slug`, `site_settings.setting_key`. Em MySQL, índices `UNIQUE` normalmente permitem vários `NULL`; por isso IDs do provedor podem ficar vazios antes da criação da cobrança.
- **Exclusão:** evitar exclusão em cascata de doações, pagamentos e autorizações. Preferir desativação, anonimização ou regras explícitas de retenção; a exclusão de projetos/campanhas associados a doações deve ser bloqueada e revista.
- **Precisão:** para `impact_indicators.value`, usar `DECIMAL(12,2)`; para dinheiro, `INT` em centavos. Não usar `FLOAT` para valores financeiros.
- **Índices úteis:** `donations(status, mode, created_at)`, `donations(donor_id)`, `donations(subscription_id)`, `donation_subscriptions(donor_id, status)`, `consent_records(purpose, granted_at)` e campos FK com grande volume. Índices definitivos serão revistos quando houver dados de testes.

## 7. Pontos para a equipe validar antes de aprovar o MER

1. **Doação anônima:** manter `donations.donor_id` opcional, permitindo doação avulsa sem cadastro?
2. **Mensalidade:** exigir cadastro mínimo de doador (nome e e-mail) para o plano recorrente e disponibilizar cancelamento?
3. **Consentimentos:** aprovar a solução com FKs opcionais e validação de **exatamente um titular** por registro?
4. **Compatibilidade:** quando uma campanha pertencer a um projeto, validar que a doação não aponte para projeto diferente?

**Padrões já aprovados:** Sequelize v6 e funcionalidades de e-mail, recuperação de senha e doação mensal no escopo.  
**Aguardam aprovação:** este MER e provedor Pix.  
**Próximo passo (após “OK”):** comparar Mercado Pago, Asaas e Efí na documentação oficial, incluindo suporte a recorrência Pix.


## 8. Revisão para implantação real (decisões e limites)

- **Segurança do login:** `users.failed_login_attempts` e `users.locked_until` passam a compor a base aprovada de 19 tabelas; são campos, não tabelas novas.
- **Autorização recorrente:** em `donation_subscriptions`, `provider_authorization_id` único e `authorized_at` registram a autorização de Pix Automático sem armazenar token bancário. Não se deve criar cobrança sem autorização vigente.
- **Depoimentos:** `authorization_reference` é referência ao documento de autorização, não o documento sensível nem uma imagem pública.
- **Idempotência de webhook:** recomenda-se uma nova tabela `payment_events` (campos possíveis `id`, `provider`, `event_id`, `event_type`, `received_at`, `processed_at`, `status`), com índice único em (`provider`, `event_id`). **Essa seria a 20ª tabela e NÃO foi aprovada; exigir decisão da equipe antes da Etapa 4.** Mesmo sem essa tabela, as doações devem ter `provider_charge_id` único e atualizações transacionais, sem confirmação duplicada.
- **Proteção de dados:** limpar nome/e-mail/telefone/observações na anonimização elegível; manter registros financeiros conforme obrigações legais e orientações da ONG. Adoção de consentimento somente quando essa for a base legal adequada.
- **Índices e restrições:** `users.email`, `roles.slug`, `posts.slug`, `projects.slug`, `campaigns.slug`, `donations.public_token` únicos; `provider_charge_id` único quando presente; `amount_cents > 0`, `goal_cents >= 0`; relacionamentos opcionais com `NULL`. Verificar em migrações as limitações de `CHECK` do MySQL utilizado.
- **Regras de aplicação:** se doação possui `campaign_id` e `project_id`, verificar a compatibilidade; `consent_records` deve apontar para exatamente um titular por registro; `testimonials` só pode ficar público com autorização válida; não armazenar credenciais financeiras no banco.
- **Observação:** este modelo é planejamento, não substitui a revisão do esquema pelo responsável da ONG nem fornece autorização para processar pagamentos.
