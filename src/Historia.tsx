import { useEffect, useRef, useState } from 'react'
import Foto from './Foto'
import { HISTORIA } from './config'

const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** História de lado: arrastar, setas, teclado ou roda do mouse. */
export default function Historia() {
  const trilho = useRef<HTMLOListElement>(null)
  const [limite, setLimite] = useState({ inicio: true, fim: false })
  /** Capítulo na tela: -1 é a abertura. */
  const [atual, setAtual] = useState(-1)

  const irPara = (i: number) => {
    const t = trilho.current!
    const alvo = t.children[i + 1] as HTMLElement
    t.scrollTo({ left: Math.min(alvo.offsetLeft, t.scrollWidth - t.clientWidth), behavior: semMovimento() ? 'instant' : 'smooth' })
  }

  const andar = (d: number) => {
    const t = trilho.current!
    const pos = ([...t.children] as HTMLElement[]).map((e) => Math.min(e.offsetLeft, t.scrollWidth - t.clientWidth))
    const x = t.scrollLeft
    const alvo = d > 0 ? pos.find((p) => p > x + 8) : pos.findLast((p) => p < x - 8)
    if (alvo !== undefined) t.scrollTo({ left: alvo, behavior: semMovimento() ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const t = trilho.current!
    const noInicio = () => t.scrollLeft < 8
    const noFim = () => t.scrollLeft + t.clientWidth > t.scrollWidth - 8
    const ver = () => {
      setLimite({ inicio: noInicio(), fim: noFim() })
      const itens = [...t.children] as HTMLElement[]
      const meio = t.scrollLeft + t.clientWidth / 2
      setAtual(noFim() ? itens.length - 2 : itens.findLastIndex((e) => e.offsetLeft <= meio) - 1)
    }

    // A roda do mouse passa um capítulo por vez; nas pontas, devolve a rolagem à página.
    let ultimo = 0
    const roda = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || scrollY > 4) return
      const agora = performance.now()
      const descansando = agora - ultimo < 750
      if (!descansando && (e.deltaY > 0 ? noFim() : noInicio())) return
      e.preventDefault()
      if (descansando || Math.abs(e.deltaY) < 8) return
      ultimo = agora
      andar(Math.sign(e.deltaY))
    }

    ver()
    t.addEventListener('scroll', ver, { passive: true })
    t.addEventListener('wheel', roda, { passive: false })
    const ro = new ResizeObserver(ver)
    ro.observe(t)
    return () => { t.removeEventListener('scroll', ver); t.removeEventListener('wheel', roda); ro.disconnect() }
  }, [])

  return (
    <section className="relative" aria-label="Nossa história">
      <ol ref={trilho} tabIndex={0} aria-label="Capítulos, em ordem de data"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
          e.preventDefault()
          andar(e.key === 'ArrowRight' ? 1 : -1)
        }}
        className="sem-barra relative flex h-[calc(100svh-72px)] min-h-[35rem] [@media(max-height:500px)]:md:min-h-[22rem] snap-x snap-mandatory overflow-x-auto overscroll-x-contain -outline-offset-4">
        {/* Abertura: meia tela, para a primeira foto já aparecer ao lado */}
        <li className="flex w-[80vw] flex-none snap-start items-center justify-center bg-rosa px-6 text-center md:w-1/2">
          <h1 className="titulo max-w-[14ch]">Uma história que foi longe <em>e voltou</em></h1>
        </li>
        {HISTORIA.map((c, i) => (
          <li key={c.quando} className="flex w-full flex-none snap-start flex-col bg-creme text-center md:flex-row">
            <Foto foto={c.foto} alt={c.alt} adiantada={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="min-h-0 w-full flex-1 object-cover object-left md:h-full md:w-1/2 md:flex-none md:bg-rosa md:object-contain md:object-center md:p-[7svh]" />
            <div className="flex flex-none flex-col items-center justify-center px-6 pt-5 pb-24 md:w-1/2 md:px-16 md:py-10 [@media(max-height:500px)]:md:px-8 [@media(max-height:500px)]:md:pt-3 [@media(max-height:500px)]:md:pb-20">
              <p className="text-[3.6rem] leading-none tracking-[-.03em] text-morango lining-nums md:text-[8.5rem] [@media(max-height:500px)]:md:text-[3.6rem]">{c.quando}</p>
              <div className="pontos my-6 text-vinho [@media(max-height:500px),(max-height:700px)_and_(max-width:767px)]:hidden max-md:!my-3 max-md:!h-7" />
              <h2 className="text-[1.6rem] leading-tight tracking-[-.01em] text-balance text-vinho md:text-[2.2rem]">{c.titulo}</h2>
              <p className="texto mt-3 md:mt-4 !max-w-[28rem]">{c.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <nav aria-label="Linha do tempo" className="absolute bottom-6 left-3 flex items-center md:bottom-9 md:left-[calc(50%+2rem)] [@media(max-height:500px)]:md:bottom-4">
        {HISTORIA.map((c, i) => (
          <button key={c.quando} type="button" onClick={() => irPara(i)} aria-current={i === atual ? 'step' : undefined}
            aria-label={`${c.quando}, capítulo ${i + 1} de ${HISTORIA.length}`}
            className={`rotulo h-12 min-w-11 cursor-pointer px-1 transition-colors ${i === atual ? 'font-semibold text-vinho underline decoration-1 underline-offset-[10px]' : 'text-chocolate/60 hover:text-vinho'}`}>
            {c.quando}
          </button>
        ))}
        <span className="rotulo ml-2 hidden text-chocolate/60 sm:inline" aria-live="polite">
          {atual < 0 ? `${HISTORIA.length} capítulos` : `${atual + 1} de ${HISTORIA.length}`}
        </span>
      </nav>
      <div className="absolute right-5 bottom-6 max-[400px]:hidden flex gap-3 text-vinho md:right-10 md:bottom-9 [@media(max-height:500px)]:md:bottom-4">
        {([[-1, 'Capítulo anterior', 'M19 12H5M11 5.5 4.5 12l6.5 6.5', limite.inicio], [1, 'Próximo capítulo', 'M5 12h14M13 5.5l6.5 6.5-6.5 6.5', limite.fim]] as const).map(([d, nome, traco, fora]) => (
          <button key={d} type="button" aria-label={nome} disabled={fora} onClick={() => andar(d)}
            className="grid size-13 cursor-pointer place-items-center border border-vinho bg-creme transition-colors hover:bg-vinho hover:text-creme disabled:invisible">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={traco} /></svg>
          </button>
        ))}
      </div>
    </section>
  )
}
