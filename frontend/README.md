# Frontend — Projeto Solidários do Amor

Frontend React + Vite + Tailwind CSS da ONG real Solidários do Amor. Este código continua o projeto já existente e **não está homologado para produção**.

## Executar em desenvolvimento (Windows / PowerShell)

1. Configure o backend e o Supabase conforme `../SUPABASE_SETUP.md`.
2. Nesta pasta `frontend`, instale as dependências e inicie o Vite:

```powershell
npm install
npm run dev
```

Acesse o endereço informado no terminal (normalmente `http://localhost:5173/`). Para criar o build de produção, execute `npm run build`, após validar as funcionalidades e as autorizações da ONG.

## Páginas e recursos

- Páginas públicas: Início, Sobre Nós, Projetos, Informações, Fotos, Rifa Online, Contato e Voluntariado.
- `/admin/login`: login administrativo com sessão protegida mantida pelo backend.
- `/admin`: painel administrativo.
- `/admin/fotos`: cadastrar/editar/excluir fotos e solicitar aprovação da publicação.
- `/admin/rifa`: configurar link externo da rifa, acessível somente a admin/gestor. A opção começa desativada.
- A galeria pública consulta fotos aprovadas na API conectada ao PostgreSQL/Supabase. No modo de desenvolvimento, pode mostrar as fotografias de prévia enquanto a API não estiver disponível; em produção a API só publica conteúdo aprovado.

## Cuidados

- A API é configurável em `.env.example`, via `VITE_API_BASE_URL` (somente endereço público da API, nunca segredos).
- Não coloque senhas nem tokens secretos em variáveis `VITE_*`, pois são incluídas no navegador.
- As imagens institucionais e informações públicas exigem confirmação da ONG e autorização de uso antes da publicação, especialmente fotos com pessoas.
- Este site não recebe pagamentos, não realiza sorteios nem processa doações Pix nesta etapa.
- Não substitua a pasta `.git` nem seus `.env` locais ao mesclar o pacote. Consulte `../docs/14-etapa-1-fotos-rifa-seguranca.md` para testes e limites.

## Recuperação de senha (Etapa 1)

As telas `/admin/esqueci-senha` e `/admin/redefinir-senha?token=...` estão integradas à API. A entrega de e-mail depende de configurações **privadas do backend**, e não de variáveis `VITE_*`. Sem remetente autorizado, o backend informa que o recurso ainda não está configurado.

## Etapa 2 — páginas públicas

- `/contato`: consulta `/api/v1/public/capabilities` e mostra um formulário somente quando o backend autorizar. Se indisponível, mostra Instagram e mensagem clara.
- `/projetos`: mantém cinco frentes institucionais existentes e mostra separadamente os projetos cadastrados com `status=publicado`.
- `/informacoes`: exibe “Dados em atualização” até que indicadores tenham `verified_at` e aprovação explícita da ONG.
- `/admin/contatos`: leitura de mensagens, acessível apenas a admin/gestor com sessão válida.
- `/politica-de-privacidade` e `/termos-de-uso`: textos **provisórios**, não substituem documentos aprovados pela ONG.

Para desenvolver: `npm ci` e `npm run dev`; para gerar pacote: `npm run build`. Não coloque credenciais em variáveis `VITE_*`.
