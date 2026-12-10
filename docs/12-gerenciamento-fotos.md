> **Histórico:** esta documentação descreve o editor local anterior. A versão atual utiliza API/MySQL e está documentada em `14-etapa-1-fotos-rifa-seguranca.md`.

# Fotos da ONG — organização e edição

## Onde as cinco novas fotografias aparecem

- **Página Fotos:** cinco fotografias novas no início da galeria, junto com a galeria já existente.
- **Página inicial:** os quatro primeiros registros aparecem na seção “Fotografias que contam histórias”.
- **Página Projetos:** o primeiro registro de entrega de mantimentos aparece no projeto **Cesta Básica Solidária** em desenvolvimento.
- **Banner principal:** permanece com foto ilustrativa horizontal; as cinco fotos novas são verticais e não têm o enquadramento ideal para um banner panorâmico.
- **Categoria:** “Entregas de mantimentos”. Conferir com a ONG se todas correspondem a essa categoria.

Arquivos otimizados em `frontend/src/assets/ong/novas-fotos/` (WebP). Originais foram enviados pelo usuário e não estão incluídos no ZIP.

## Onde editar agora

1. Abra `frontend` no VS Code e execute `npm install` / `npm run dev`.
2. No navegador, acesse `http://localhost:5173/admin/fotos`.
3. Altere imagens, título ou categoria, clique **Salvar prévia** e abra `/fotos` ou a página inicial.

**Limitação importante:** esse editor é apenas uma simulação funcional LOCAL, sem login. Salva alterações no `localStorage` do navegador, **não** altera arquivos no disco, **não** envia para o GitHub, **não** sincroniza para outros computadores. A rota `/admin/fotos` não está disponível no build de produção.

Para editar o conteúdo inicial que vem no ZIP, altere `frontend/src/data/siteContent.js`, na lista `fotosEnviadas` (e substitua as imagens WebP na pasta indicada).

## Como será o painel verdadeiro

Quando backend e autenticação estiverem concluídos:
- Menu `/admin` → **Fotos e galeria**;
- Upload seguro com limites, verificação de conteúdo, armazenamento privado ou controlado, nomes aleatórios;
- Título, texto alternativo, projeto, ordem, data e estado publicado/rascunho;
- Campo para registrar autorização de uso de imagem, incluindo responsável legal no caso de crianças;
- Só `admin` e `editor` autorizados poderão modificar;
- A interface pública consultará somente fotos publicadas por API.

**Nunca publicar fotos de pessoas identificáveis sem conferir as autorizações necessárias.** As crianças retratadas precisam de autorização de seus responsáveis. Em produção as cinco fotos novas permanecem ocultas no componente de galeria até revisão explícita (`revisada: true`). As imagens já existentes no site também precisam de revisão antes de qualquer lançamento público.
