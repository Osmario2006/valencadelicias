# Valença Delícias: landing page

React + TypeScript, Vite, Tailwind CSS e GSAP ScrollTrigger.

    npm install
    npm run dev
    npm run build   # gera dist/

- `index.html` e `historia.html`: as duas páginas do site.
- `src/config.ts`: links de contato, prazo de Natal e capítulos da história.
- `src/MontagemDoBolo.tsx`: seção presa à tela, controlada pela rolagem, e versão estática.
- `src/sequencia.ts`: download progressivo e memória limitada dos frames.
- `scripts/prerenderizar.mjs`: roda no build e grava o conteúdo pronto no HTML.
- `scripts/extrair-frames.py video.mp4`: refaz os frames se o vídeo mudar (ffmpeg e Pillow).
  Se mudar a quantidade ou o tamanho, troque também o nome da pasta (o navegador guarda os antigos) e atualize `DESKTOP` e `MOBILE` em `src/sequencia.ts`.

## Pedido de orçamento
`WHATSAPP_NUMERO` em `src/config.ts`: com o número (DDI + DDD, só dígitos), o formulário abre o WhatsApp já com a mensagem escrita. Vazio, ele copia a mensagem e abre o link da bio.

## Ponto seguro
O ramo `ponto-seguro` guarda a versão de 17/12/2026, antes da auditoria. Para voltar: `git checkout ponto-seguro -- . && git commit`.
