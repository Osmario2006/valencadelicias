// Grava o conteúdo pronto dentro de cada HTML: a página aparece antes do JavaScript.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
const { paginas } = await import('../.servidor/servidor.js')
const fontes = readdirSync('dist/assets').filter((f) => f.endsWith('.woff2'))
const preload = fontes.map((f) => `<link rel="preload" as="font" type="font/woff2" href="./assets/${f}" crossorigin />`).join('\n    ')
for (const [arquivo, render] of Object.entries(paginas)) {
  const html = readFileSync(`dist/${arquivo}`, 'utf8')
  if (!html.includes('<div id="root"></div>')) throw new Error(`#root não encontrado em ${arquivo}`)
  writeFileSync(`dist/${arquivo}`, html.replace('<div id="root"></div>', () => `<div id="root">${render()}</div>`).replace('</title>', () => `</title>\n    ${preload}`))
}
rmSync('.servidor', { recursive: true })
