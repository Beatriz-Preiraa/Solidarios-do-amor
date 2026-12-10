> **Atualização de arquitetura:** este documento registra decisões históricas de MySQL. A configuração implementada mais recente usa PostgreSQL no Supabase; consulte `../SUPABASE_SETUP.md` (ou `SUPABASE_SETUP.md` na raiz, conforme o local do arquivo).

# 00 — Decisões de escopo (Etapa 0)

**Atualizado:** 28/10/2026  
**Projeto:** sistema web para a ONG **real** Solidários do Amor, destinado à publicação e uso pela própria organização.  
**Situação:** documento pronto para revisão; **a Etapa 0 não foi encerrada**.

## 1. Identidade e finalidade

- ONG: **Solidários do Amor**, nome oficial conforme informado pelo responsável pelo projeto.
- Cidade/UF, razão social, CNPJ, endereço, dirigentes, contato e autorização de marca: **A CONFIRMAR COM A ONG**. Não inventar ou copiar de terceiros.
- Equipe: 4–5 estudantes do 5º semestre de ADS. Projeto acadêmico **com implantação real prevista**.
- Site responsivo e acessível; páginas: Início, Sobre Nós, Projetos, Blog, Transparência, Seja Voluntário, Contato e **Doe Agora**.
- Inspirações apenas de estrutura/tom: amigosdobem.org e spinvisivel.org. É proibido copiar design, textos, fotos e marca sem permissão.
- Identidade visual proposta: verde-escuro, branco, bege e detalhes em amarelo/laranja; banner-base: “Pequenas ações. Grandes transformações.”

## 2. Decisões já aprovadas

| Tema | Decisão | Justificativa ou condição |
|---|---|---|
| Frontend | React (Vite), Tailwind, React Router, JavaScript | Conteúdos próximos do curso; sem TypeScript |
| Backend | Node.js + Express (API REST `/api/v1`) | Monólito modular simples; sem microsserviços |
| Banco | MySQL | Relacional, adequado ao MER e ao curso |
| ORM | **Sequelize v6** | Modelos e migrations com JavaScript; equipe conhece SQL; manter consulta segura e migrações versionadas |
| Repositório | **Privado**; `main` + branch existente `planejamento` | Código/planejamento sob controle; não significa que o site publicado será privado |
| E-mails automáticos | **Incluir** | Agradecimento, avisos de contato e redefinição de senha; remetente institucional ainda a confirmar |
| Recuperação de senha | **Incluir** | Token aleatório, guardado como hash, expiração e uso único |
| Doação mensal | **Incluir** | Pix Automático verdadeiro, com autorização e cancelamento; depende de provedor elegível |
| MER | **19 tabelas aprovadas como base** | Inclui consentimento, depoimentos, tokens e planos mensais; revisar extensões antes de alterar |

## 3. Regras para uma ONG real

- Desenvolver com **dados fictícios**; produção com dados reais fornecidos pela ONG, acesso controlado e LGPD.
- Todos os indicadores e documentos publicados precisam de fonte real e autorização. Sem dados: **Dados em atualização**.
- Nunca apresentar balanços, depoimentos ou números inventados como reais.
- Doação única e mensal com **testes/sandbox primeiro**. Somente habilitar Pix real após homologação técnica, conta aprovada e autorização da ONG.
- Manter separação rígida de `demo` e `real`. Arrecadação real = `status = confirmado` **e** `mode = real`, com conciliação do provedor.
- Se a integração real não estiver liberada, a página pública deve mostrar **Doações em breve**. Jamais simular uma doação no site público.
- Conteúdos pessoais, fotos, depoimentos, política de privacidade e permissões precisam de autorização/documentação adequada. A base legal de tratamento será definida com revisão jurídica; **nem tudo depende necessariamente de consentimento**.

## 4. Escolhas ainda pendentes

1. **Provedor Pix**: Asaas é **recomendação inicial**, **não escolha final**; comparar com Mercado Pago e Efí, confirmar Pix Automático, elegibilidade e taxas da conta da ONG. Ver `03-provedor-pix.md`.
2. Município/UF, razão social/CNPJ e documentos oficiais: **A CONFIRMAR COM A ONG**.
3. Remetente e provedor de e-mail, política de envio e custo: **A DEFINIR**.
4. Domínio, hospedagem, orçamento, suporte, responsável por contas e backups: **A DEFINIR**.
5. Política de privacidade, bases legais, períodos de retenção, uso de marca/fotos, autorização para publicar e operar Pix: **APROVAÇÃO INSTITUCIONAL/JURÍDICA NECESSÁRIA**.
6. Extensão para tabela de eventos de webhook (20ª tabela) para idempotência e auditoria: **proposta técnica pendente**; não altera automaticamente o MER de 19 tabelas aprovado.

## 5. Marcos e decisões de Git

- Branch de trabalho existente: `planejamento` (não utilizar o nome antigo `etapa-0-planejamento`).
- `main` estável e sem push direto; usar PR com revisão de colega e merge commit.
- Documentação é o objetivo da Etapa 0; sem código de funcionalidades.
- Próximo commit **somente após revisão e autorização**: `docs: corrige planejamento para ong real`.
- Não considerar Etapa 0 concluída enquanto restarem decisões críticas sem aprovação.
