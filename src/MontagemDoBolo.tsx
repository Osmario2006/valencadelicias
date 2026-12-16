import { useEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { WHATSAPP } from './config'
import { DESKTOP, MOBILE, Sequencia } from './sequencia'

gsap.registerPlugin(ScrollTrigger)

/** Trecho que toca sozinho na abertura: a massa desce um pouco e para no ar. */
const ENTRADA = 0.065
/** Parte da rolagem que move o bolo; o resto segura o bolo pronto na tela. */
const FIM_DO_VIDEO = 0.94

type Navegador = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }

function prefereEstatico() {
  const n = navigator as Navegador
  return (
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    n.connection?.saveData === true ||
    (n.deviceMemory ?? 8) <= 1 ||
    !('createImageBitmap' in window)
  )
}

export default function MontagemDoBolo() {
  const [estatico, setEstatico] = useState(prefereEstatico)
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const mudar = () => setEstatico(prefereEstatico())
    mq.addEventListener('change', mudar)
    return () => mq.removeEventListener('change', mudar)
  }, [])
  return estatico ? <VersaoEstatica /> : <VersaoAnimada />
}

/** Fundo, logo, atalho de encomenda e seta: iguais nas duas versões. */
function Palco({ children, seta, aoDescer }: { children: ReactNode; seta: boolean; aoDescer: () => void }) {
  return (
    <>
      <img src="./backdrop.webp" alt="" className="absolute inset-0 size-full" />
      {children}
      <div className="absolute inset-x-0 top-0 flex justify-center p-5 pt-[9svh] md:justify-between md:px-10 md:pt-8">
        <img src="./logo-claro.webp" alt="Valença Delícias Confeitaria" className="h-auto w-44 md:w-32" />
        <a href={WHATSAPP} className="botao botao-claro hidden min-w-44 self-start md:inline-flex">Encomendar</a>
      </div>
      <button type="button" onClick={aoDescer} aria-label="Rolar para ver o bolo ser montado" tabIndex={seta ? 0 : -1}
        className={`absolute bottom-7 left-1/2 grid size-14 -translate-x-1/2 cursor-pointer place-items-center rounded-full bg-creme text-vinho transition-opacity duration-500 ${seta ? '' : 'pointer-events-none opacity-0'}`}>
        <svg viewBox="0 0 24 24" className="seta size-7" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 4v15M5.5 12.5 12 19l6.5-6.5" />
        </svg>
      </button>
    </>
  )
}

function VersaoAnimada() {
  const secao = useRef<HTMLElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [noInicio, setNoInicio] = useState(true)

  useEffect(() => {
    const tela = canvas.current!
    const area = palco.current!
    const conjunto = matchMedia('(max-width: 767px)').matches ? MOBILE : DESKTOP
    const estado = { entrada: 0, rolagem: 0 }
    let video = 0

    // Preenche a tela sem cortar o bolo. Em tela estreita, o recorte abre aos
    // poucos e compensa a aproximação da câmera: o bolo mantém o mesmo tamanho.
    const enquadrar = () => {
      const L = area.clientWidth, A = area.clientHeight
      const { largura, altura } = conjunto
      const visivel = altura * (0.86 + 0.2 * Math.min(1, video / 0.8))
      const escala = Math.min(Math.max(L / largura, A / altura), L / visivel, A / (altura * 0.88))
      const w = largura * escala, h = altura * escala
      const topo = Math.max(0, A - h)
      Object.assign(tela.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${(L - w) / 2}px, ${topo}px)` })
      const lados = w < L - 1 ? 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)' : 'linear-gradient(#000, #000)'
      const cima = topo > 1 ? 'linear-gradient(transparent, #000 11%)' : 'linear-gradient(#000, #000)'
      tela.style.maskImage = `${lados}, ${cima}`
      tela.style.maskComposite = 'intersect'
    }

    const atualizar = () => {
      const r = Math.min(1, estado.rolagem / FIM_DO_VIDEO)
      video = estado.entrada + (1 - estado.entrada) * r
      seq.irPara(video)
      enquadrar()
      setNoInicio(estado.rolagem < 0.012)
    }

    const seq = new Sequencia(tela, conjunto, () => {
      gsap.to(estado, { entrada: ENTRADA, duration: 1.1, ease: 'power2.out', onUpdate: atualizar })
    })
    enquadrar()
    void seq.carregar()

    const ro = new ResizeObserver(enquadrar)
    ro.observe(area)
    const anim = gsap.to(estado, {
      rolagem: 1,
      ease: 'none',
      scrollTrigger: { trigger: secao.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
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
    <section ref={secao} className="relative h-[420vh]" aria-label="Montagem do bolo">
      <div ref={palco} className="sticky top-0 h-svh overflow-hidden bg-fundo-video">
        <Palco seta={noInicio} aoDescer={() => scrollTo({ top: innerHeight * 0.9, behavior: 'smooth' })}>
          <canvas ref={canvas} role="img" className="absolute top-0 left-0 max-w-none"
            aria-label="Bolo de morango sendo montado: massa, recheio, cobertura e frutas no topo" />
        </Palco>
      </div>
    </section>
  )
}

/** Movimento reduzido, economia de dados ou aparelho limitado: só o bolo pronto. */
function VersaoEstatica() {
  return (
    <section className="relative h-svh overflow-hidden bg-fundo-video">
      <Palco seta aoDescer={() => scrollTo({ top: innerHeight })}>
        <img src="./frames/desktop/149.webp" alt="Bolo branco com morangos no topo" width={1600} height={900}
          className="absolute inset-x-0 bottom-0 h-[52svh] w-full object-cover object-top [mask-image:linear-gradient(transparent,#000_11%)] md:h-full md:[mask-image:none]" />
      </Palco>
    </section>
  )
}
