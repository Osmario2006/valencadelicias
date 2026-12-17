/**
 * Sequência de frames com memória limitada.
 * - Os arquivos comprimidos (poucos MB) ficam guardados como Blob.
 * - Só os frames próximos da posição atual ficam decodificados, mais
 *   alguns frames-chave para a rolagem rápida nunca mostrar tela vazia.
 */
export type Conjunto = { pasta: string; total: number; largura: number; altura: number; janela: number }

export const DESKTOP: Conjunto = { pasta: 'desktop', total: 150, largura: 1600, altura: 900, janela: 10 }
export const MOBILE: Conjunto = { pasta: 'celular-960', total: 104, largura: 960, altura: 864, janela: 8 }

const PASSO_CHAVE = 10
const CONEXOES = 6
/** Frames da entrada automática (o fim do vídeo, com o bolo pronto), baixados antes de todos. */
const ENTRADA = 0.12

/** Em 3G, usa metade dos frames: a montagem continua inteira, com metade do peso. */
function redeLenta() {
  const c = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection
  return c?.effectiveType === '3g'
}

export class Sequencia {
  private blobs: (Blob | undefined)[]
  private bitmaps = new Map<number, ImageBitmap>()
  private decodificando = new Set<number>()
  private aborto = new AbortController()
  private alvo: number
  private daEntrada: number[]
  private desenhado = -1
  private iniciada = false
  private ctx: CanvasRenderingContext2D
  private aoAparecer: () => void
  readonly conjunto: Conjunto
  private aoIniciar: () => void
  private avisou = false

  constructor(canvas: HTMLCanvasElement, conjunto: Conjunto, aoIniciar: () => void, aoAparecer: () => void) {
    this.conjunto = conjunto
    this.aoIniciar = aoIniciar
    this.blobs = new Array(conjunto.total)
    this.alvo = conjunto.total - 1
    const n = Math.ceil(conjunto.total * ENTRADA) + 1
    this.daEntrada = Array.from({ length: n }, (_, i) => conjunto.total - 1 - i)
    canvas.width = conjunto.largura
    canvas.height = conjunto.altura
    this.ctx = canvas.getContext('2d', { alpha: false })!
    this.aoAparecer = aoAparecer
  }

  /** Baixa a entrada, depois 1 a cada 8 frames e por fim os intervalos. */
  async carregar() {
    if (this.iniciada) return
    this.iniciada = true
    const { total, pasta } = this.conjunto
    const fila = [...new Set([...this.daEntrada, 0, ...(redeLenta() ? [8, 4, 2] : [8, 4, 2, 1]).flatMap((p) =>
      Array.from({ length: Math.ceil(total / p) }, (_, i) => i * p).reverse())])]
    // Prévia hospedada com limite de arquivos: frames agrupados em 4 pacotes (npm run build:previa).
    if (import.meta.env.MODE === 'previa') {
      for (let k = 0; k < 4; k++) {
        const r = await fetch(`./pacotes/${pasta}-${k}.json`, { signal: this.aborto.signal }).catch(() => null)
        if (!r?.ok) continue
        for (const [i, b64] of (await r.json()) as [number, string][]) {
          this.blobs[i] = new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/webp' })
        }
        this.atualizarJanela()
      }
      return
    }
    const operario = async () => {
      for (let i = fila.shift(); i !== undefined; i = fila.shift()) {
        const url = `${import.meta.env.BASE_URL}frames/${pasta}/${String(i).padStart(3, '0')}.webp`
        for (let tentativa = 0; tentativa < 3 && !this.blobs[i]; tentativa++) {
          try {
            const r = await fetch(url, { signal: this.aborto.signal })
            if (r.ok) this.blobs[i] = await r.blob()
          } catch {
            if (this.aborto.signal.aborted) return
          }
        }
        this.atualizarJanela()
      }
    }
    await Promise.all(Array.from({ length: CONEXOES }, operario))
  }

  irPara(fracao: number) {
    this.alvo = Math.round(Math.min(1, Math.max(0, fracao)) * (this.conjunto.total - 1))
    this.desenhar()
    this.atualizarJanela()
  }

  destruir() {
    this.aborto.abort()
    this.bitmaps.forEach((b) => b.close())
    this.bitmaps.clear()
  }

  private avisarInicio() {
    if (this.avisou) return
    if (this.daEntrada.some((i) => !this.bitmaps.has(i))) return
    this.avisou = true
    this.aoIniciar()
  }

  private necessario(i: number) {
    return i % PASSO_CHAVE === 0 || Math.abs(i - this.alvo) <= this.conjunto.janela || (!this.avisou && this.daEntrada.includes(i))
  }

  private atualizarJanela() {
    for (const [i, b] of this.bitmaps) {
      if (!this.necessario(i) && i !== this.desenhado) { b.close(); this.bitmaps.delete(i) }
    }
    const faltam = this.blobs
      .map((b, i) => (b && this.necessario(i) && !this.bitmaps.has(i) && !this.decodificando.has(i) ? i : -1))
      .filter((i) => i >= 0)
      .sort((a, b) => Math.abs(a - this.alvo) - Math.abs(b - this.alvo))
    for (const i of faltam.slice(0, Math.max(0, 4 - this.decodificando.size))) void this.decodificar(i)
  }

  private async decodificar(i: number) {
    this.decodificando.add(i)
    try {
      const b = await createImageBitmap(this.blobs[i]!)
      if (this.aborto.signal.aborted) return b.close()
      this.bitmaps.set(i, b)
      this.desenhar()
      this.avisarInicio()
    } catch {
      this.blobs[i] = undefined // arquivo inválido: usa o vizinho
    } finally {
      this.decodificando.delete(i)
      if (!this.aborto.signal.aborted) this.atualizarJanela()
    }
  }

  private desenhar() {
    let melhor = -1
    for (const i of this.bitmaps.keys()) {
      if (melhor < 0 || Math.abs(i - this.alvo) < Math.abs(melhor - this.alvo)) melhor = i
    }
    if (melhor < 0 || melhor === this.desenhado) return
    this.ctx.drawImage(this.bitmaps.get(melhor)!, 0, 0, this.conjunto.largura, this.conjunto.altura)
    if (this.desenhado < 0) this.aoAparecer()
    this.desenhado = melhor
  }
}
