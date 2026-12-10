# Validações executadas nesta entrega — Etapa 2

**29/10/2026** — validação no ambiente de geração do pacote, **sem MySQL do usuário**.

- 12/12 testes unitários do backend: **passaram**.
- 23 arquivos JS/JSX do frontend: sintaxe analisada; **sem erro** na primeira rodada; após ajustes finais de texto, os componentes foram analisados novamente.
- Endpoints executados em servidor HTTP local sem banco: `/health` **200**, `/public/capabilities` **200** (`contactEnabled=false`), `/public/indicators` **200** (lista vazia), `/admin/contact-messages` sem login **401**, envio de contato desativado **503**.
- Sintaxe de todos os arquivos `.js` do backend: **sem erros**.
- Build Vite/React: **não concluído neste ambiente**, porque os `node_modules` herdados estavam instalados para Windows e faltam os binários Linux do Rollup/esbuild. Executar `npm ci` e `npm run build` no Windows; não copiar `node_modules` entre sistemas.
- MySQL real e fluxo de notificação por e-mail: **pendentes de teste**, por dependerem de variáveis e serviços privados do usuário.
- Sem alteração do GitHub, banco ou arquivos locais do usuário.

**Não homologado para publicação.** É necessário revisar, junto à ONG, conteúdo institucional, imagens, condições do formulário, retenção de dados e autorizações.
