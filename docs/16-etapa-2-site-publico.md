# Etapa 2 — Site público e integração de conteúdo

**Data:** 29/10/2026  
**Status:** código entregue para testes; publicação real depende da ONG.

## Entregas implementadas

1. Mantidos o layout React, as páginas de cinco projetos, Sobre, Informações, Fotos, Rifa Online, Voluntariado, Contato, Política e Termos. O menu **não** reintroduz Blog nem Transparência, conforme decisão mais recente.
2. `/api/v1/public/projects`: somente registros do MySQL com `status='publicado'`; a página exibe esses registros separados da apresentação institucional. Não há seed público inventado.
3. `/api/v1/public/indicators`: somente dados com `verified_at` preenchido **e** autorização explícita pela variável `PUBLIC_VERIFIED_INDICATORS=true`. Sem dados aprovados: “Dados em atualização”. O modelo de dados ainda não tem um campo de evidência da fonte: a ONG deverá validar manualmente antes de habilitar.
4. `/contato`: formulário responsivo com acessibilidade, validação frontend/backend, limite de tamanho, anti-spam simples e limite de requisições. Registra mensagens no MySQL e confirma leitura do aviso na tabela de consentimentos, em transação.
5. `/api/v1/admin/contact-messages` e `/admin/contatos`: acesso somente por administrador ou gestor; nunca retorna mensagens na API pública.
6. E-mail de aviso de novo contato opcional via Resend, sem incluir PII no conteúdo da notificação. Falha do e-mail não perde o registro no banco.
7. Páginas de privacidade e termos com **rascunhos claramente identificados**; CNPJ público omitido até confirmação oficial.
8. Correção validada na Etapa 1 de carregamento das imagens (`Cross-Origin-Resource-Policy: same-site`) preservada. Dependência `uuid` fixada em 11.1.1 via override para manter a mitigação local anterior.

## Restrições de produção

- `CONTACT_FORM_ENABLED=false` é o padrão. Não habilitar antes de o responsável da ONG confirmar base legal, aviso de privacidade, tempo de retenção, canal de solicitação de exclusão/atendimento e responsáveis pelo banco.
- `PUBLIC_VERIFIED_INDICATORS=false` é o padrão. Nunca publicar quantidades fictícias.
- Textos institucionais e fotos importadas da apresentação precisam de confirmação de direitos autorais, autorização de imagem e revisão da ONG. Não publicar diretamente este ZIP.
- Dados pessoais são gravados em `contact_messages` e `consent_records` quando o formulário está habilitado. Planejar backup, acesso e retenção.
- Voluntariado ainda apresenta canal de contato (cadastro de voluntários é escopo da Etapa 5); Pix real está fora da Etapa 2; Rifa continua desativada até autorização.
- O formulário não promete resposta automática quando o serviço de e-mail não está configurado.

## Instruções de atualização sem perder Etapa 1

1. Faça backup e **não** copie `.git`, `.env`, nem apague `backend/uploads/gallery`.
2. Use a pasta `Projeto_Solidarios_do_Amor_02` como nova referência, mas confira as diferenças com sua branch `desenvolvimento-site` antes de sobrescrever arquivos locais. Esta entrega não faz push.
3. Mantenha a configuração de `uuid` que você já testou; este pacote replica o `overrides` do `package.json`, mas execute `npm install` para revalidar o lock se sua versão local for diferente.
4. Certifique-se de já ter aplicado as migrações 001–003. **Etapa 2 não requer migração nova.**
5. Execute em `backend`: `npm ci`, `npm test`, `npm audit`, `npm run dev`. Em `frontend`: `npm ci`, `npm run build`, `npm run dev`.
6. Testes manuais: páginas mobile, foto autorizada vs privada, painel, API de contatos com formulário desligado (esperado HTTP 503), lista privada (esperado HTTP 401 sem login), projetos publicados e indicadores desabilitados. Habilitar dados de contato somente após aprovação da ONG.

## O que ainda exige homologação

- E-mails reais e recuperação de senha com remetente configurado.
- Aprovação jurídica e institucional do formulário, termos, privacidade e uso de fotos.
- Testes integrados com o MySQL local, navegação em celulares e revisão do conteúdo pela ONG.
- Confirmação do domínio, suporte e políticas de retenção antes da publicação.

**A Etapa 2 é uma entrega de código, não um aceite formal para produção.**
