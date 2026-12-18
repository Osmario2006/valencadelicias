import { useEffect, useRef, useSyncExternalStore, type ReactNode, type Ref } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { abrirMenu } from './Cabecalho'
import { DESKTOP, MOBILE, Sequencia } from './sequencia'

gsap.registerPlugin(ScrollTrigger)

/** O vídeo é a montagem; aqui ele anda ao contrário. Pontos de 0 (prato vazio) a 1 (bolo pronto). */
const ABERTURA = 1
/** Na abertura a câmera recua sozinha até aqui: logo abaixo disso os morangos começam a subir. */
const BOLO_PRONTO = 0.88
/** Último ponto: a primeira massa, no ar. */
const DESMONTADO = 0.03
/** Parte da rolagem que move o bolo; o resto segura a última cena. */
const FIM_DO_VIDEO = 0.96

/** Celular em pé ou deitado: usa os frames menores. Igual à regra do .cartaz no CSS. */
const CELULAR = '(max-width: 767px), (pointer: coarse) and (max-height: 500px)'

type Navegador = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }

function prefereEstatico() {
  const n = navigator as Navegador
  return (
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    n.connection?.saveData === true ||
    /2g/.test(n.connection?.effectiveType ?? '') ||
    (n.deviceMemory ?? 8) <= 1 ||
    !('createImageBitmap' in window)
  )
}

function observarMovimento(avisar: () => void) {
  const mq = matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', avisar)
  return () => mq.removeEventListener('change', avisar)
}

export default function MontagemDoBolo() {
  const estatico = useSyncExternalStore(observarMovimento, prefereEstatico, () => false)
  // O id fica num bloco que não muda quando a versão troca: o cabeçalho observa este bloco.
  return <div id="abertura">{estatico ? <VersaoEstatica /> : <VersaoAnimada />}</div>
}

/** Bolo em cima; embaixo, a renda rosa com a frase da marca e a seta. Iguais nas duas versões. */
function Palco({ area, frase, children, aoDescer }: { area?: Ref<HTMLDivElement>; frase?: Ref<HTMLDivElement>; children: ReactNode; aoDescer: () => void }) {
  return (
    <>
      <div ref={area} className="fundo-do-video relative min-h-0 flex-1 overflow-hidden">
        {children}
        <div className="absolute inset-x-0 top-0 grid grid-cols-[1fr_auto_1fr] items-start px-5 pt-4 md:grid-cols-[auto_auto_1fr] md:gap-5 md:px-10 md:pt-7">
          <button type="button" aria-label="Abrir menu" aria-haspopup="dialog" onClick={abrirMenu}
            className="barrinhas -ml-3 grid size-12 cursor-pointer content-center justify-center gap-[7px] text-creme">
            <span /><span /><span />
          </button>
          <img src="./logo-claro.webp" alt="Valença Delícias Confeitaria" width={540} height={391} className="mt-[3svh] h-auto w-[min(12rem,25svh)] md:mt-0 md:w-32" />
          <a href="#encomenda" className="botao botao-claro hidden min-w-40 justify-self-end bg-chocolate/35 backdrop-blur-sm md:inline-flex">Encomendar</a>
        </div>
      </div>
      <div className="renda flex h-(--base) flex-none items-center gap-4 bg-rosa px-5 text-vinho [--onda:var(--color-rosa)] md:px-10">
        <div ref={frase} className="mx-auto max-w-[38rem] flex-1 text-center">
          <h1 className="text-[clamp(1.2rem,4.6vw,1.75rem)] leading-tight italic text-balance">A delicadeza de transformar momentos em memórias</h1>
          <p className="rotulo mt-1.5 !text-[.8rem] text-chocolate/85 md:!text-[.875rem]">Confeitaria artesanal e personalizada em Aracaju</p>
        </div>
        <button type="button" onClick={aoDescer} aria-label="Rolar para descer a página" className="grid size-12 flex-none cursor-pointer place-items-center rounded-full border border-current md:size-14">
          <svg viewBox="0 0 24 24" className="seta size-6 md:size-7" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v15M5.5 12.5 12 19l6.5-6.5" />
          </svg>
        </button>
      </div>
    </>
  )
}

function VersaoAnimada() {
  const secao = useRef<HTMLElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cartaz = useRef<HTMLImageElement>(null)
  const frase = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tela = canvas.current!
    const area = palco.current!
    const conjunto = matchMedia(CELULAR).matches ? MOBILE : DESKTOP
    const estado = { pronto: ABERTURA, rolagem: 0 }
    let video = ABERTURA

    // Preenche a tela sem cortar o bolo. Em tela estreita, o recorte abre aos
    // poucos e compensa a aproximação da câmera: o bolo mantém o mesmo tamanho.
    // Medidas e máscara só mudam com a tela; a rolagem mexe apenas no transform.
    const { largura, altura } = conjunto
    let L = 0, A = 0, base = 1
    const escalaEm = (v: number) => {
      const visivel = altura * (0.86 + 0.2 * Math.min(1, v / 0.8))
      return Math.min(Math.max(L / largura, A / altura), L / visivel, A / (altura * 0.88))
    }
    const enquadrar = () => {
      const e = escalaEm(video)
      tela.style.transform = `translate3d(${(L - largura * e) / 2}px, ${Math.max(0, A - altura * e)}px, 0) scale(${e / base})`
    }
    const medir = () => {
      L = area.clientWidth
      A = area.clientHeight
      base = escalaEm(0) // a maior das escalas
      const menor = escalaEm(1)
      const lados = largura * menor < L - 1 ? 'linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent)' : 'linear-gradient(#000, #000)'
      const cima = altura * menor < A - 1 ? 'linear-gradient(transparent, #000 11%)' : 'linear-gradient(#000, #000)'
      Object.assign(tela.style, { width: `${largura * base}px`, height: `${altura * base}px`, maskImage: `${lados}, ${cima}`, maskComposite: 'intersect' })
      enquadrar()
    }

    const atualizar = () => {
      const r = Math.min(1, estado.rolagem / FIM_DO_VIDEO)
      video = estado.pronto + (DESMONTADO - estado.pronto) * r
      seq.irPara(video)
      // A frase se dissolve logo no começo da rolagem.
      frase.current!.style.opacity = String(Math.max(0, 1 - estado.rolagem / 0.1))
      enquadrar()
    }

    const seq = new Sequencia(tela, conjunto, () => {
      gsap.to(estado, { pronto: BOLO_PRONTO, duration: 1.8, ease: 'power2.out', onUpdate: atualizar })
    }, () => {
      // O canvas assume no mesmo enquadramento do cartaz.
      tela.style.visibility = 'visible'
      cartaz.current!.style.visibility = 'hidden'
    })
    medir()
    void seq.carregar()

    const ro = new ResizeObserver(medir)
    ro.observe(area)
    const anim = gsap.to(estado, {
      rolagem: 1,
      ease: 'none',
      scrollTrigger: { trigger: secao.current, start: 'top top', end: 'bottom bottom', scrub: conjunto === MOBILE ? 0.35 : 0.5 },
      onUpdate: atualizar,
    })

    return () => {
      anim.scrollTrigger?.kill()
      gsap.killTweensOf(estado)
      ro.disconnect()
      seq.destruir()
    }
  }, [])

  return (
    <section ref={secao} className="relative h-[260vh] bg-rosa md:h-[340vh]" aria-label="Bolo se desmontando em camadas">
      <div className="palco sticky top-0 flex h-dvh flex-col">
        <Palco area={palco} frase={frase} aoDescer={() => scrollTo({ top: innerHeight * 0.9, behavior: 'smooth' })}>
          <Cartaz imagem={cartaz} />
          <canvas ref={canvas} role="img" className="invisible absolute top-0 left-0 max-w-none origin-top-left will-change-transform"
            aria-label="Bolo de morango que se desmonta com a rolagem: frutas, cobertura, recheio e massa" />
        </Palco>
      </div>
    </section>
  )
}

/** Bolo pronto, parado: primeira imagem da página e versão sem movimento. */
function Cartaz({ imagem }: { imagem?: Ref<HTMLImageElement> }) {
  return (
    <picture>
      <source media={CELULAR} srcSet="./frames/celular-960/103.webp" />
      <img ref={imagem} src="./frames/desktop/149.webp" alt="Bolo branco com morangos no topo" fetchPriority="high" className="cartaz" />
    </picture>
  )
}

/** Movimento reduzido, economia de dados ou aparelho limitado: só o bolo pronto. */
function VersaoEstatica() {
  return (
    <section className="palco flex h-dvh flex-col">
      <Palco aoDescer={() => scrollTo({ top: innerHeight })}><Cartaz /></Palco>
    </section>
  )
}
