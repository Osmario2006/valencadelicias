import { useEffect, useRef, useState } from 'react'
import { DesenhoDaMoldura, Quadro } from './Moldura'
import { HISTORIA } from './config'

/** Parede de quadros: anda para os lados, com setas, teclado ou arrastando no celular. */
export default function Historia() {
  const parede = useRef<HTMLOListElement>(null)
  const [limite, setLimite] = useState({ inicio: true, fim: false })

  useEffect(() => {
    const p = parede.current!
    const ver = () => setLimite({ inicio: p.scrollLeft < 8, fim: p.scrollLeft + p.clientWidth > p.scrollWidth - 8 })
    ver()
    p.addEventListener('scroll', ver, { passive: true })
    const ro = new ResizeObserver(ver)
    ro.observe(p)
    return () => { p.removeEventListener('scroll', ver); ro.disconnect() }
  }, [])

  const andar = (d: number) => {
    const p = parede.current!
    const passo = (p.children[1] as HTMLElement).offsetLeft - (p.children[0] as HTMLElement).offsetLeft
    p.scrollBy({ left: d * passo, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return (
    <section className="relative overflow-hidden bg-rosa pt-12 pb-20 text-center md:pt-9 md:pb-16">
      <DesenhoDaMoldura />
      <h1 className="titulo mx-auto max-w-[18ch] px-5 md:max-w-none md:!text-[clamp(2.4rem,3.4vw,3.1rem)]">Uma história que foi longe <em>e voltou</em></h1>
      <ol ref={parede} tabIndex={0} aria-label="Quadros da história, em ordem de data"
        className="sem-barra relative mt-8 flex md:mt-5 snap-x snap-mandatory [justify-content:safe_center] gap-6 overflow-x-auto px-[11vw] pt-2 pb-4 md:snap-proximity md:gap-14 md:px-16">
        {HISTORIA.map((c) => (
          <li key={c.quando} className="w-[78vw] max-w-[21rem] flex-none snap-center md:w-[clamp(16.5rem,33svh,22rem)]">
            <Quadro foto={c.foto} alt={c.alt} />
            <p className="mt-4 text-[3.2rem] leading-none tracking-[-.02em] text-morango lining-nums">{c.quando}</p>
            <h2 className="mt-2 text-[1.35rem] leading-tight text-balance text-vinho uppercase">{c.titulo}</h2>
            <p className="mt-3 text-pretty">{c.texto}</p>
          </li>
        ))}
      </ol>
      {!(limite.inicio && limite.fim) && (
        <div className="mt-6 flex justify-center gap-4 text-vinho lg:absolute lg:top-12 lg:right-10 lg:mt-0">
          {([[-1, 'Quadro anterior', 'M19 12H5M11 5.5 4.5 12l6.5 6.5', limite.inicio], [1, 'Próximo quadro', 'M5 12h14M13 5.5l6.5 6.5-6.5 6.5', limite.fim]] as const).map(([d, nome, traco, fora]) => (
            <button key={d} type="button" aria-label={nome} disabled={fora} onClick={() => andar(d)}
              className="grid size-13 cursor-pointer place-items-center border border-current transition-opacity disabled:cursor-default disabled:opacity-30">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={traco} /></svg>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
