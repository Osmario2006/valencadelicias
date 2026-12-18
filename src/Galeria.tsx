import { useEffect, useRef, useState } from 'react'
import Foto from './Foto'
import TAMANHOS from './fotos.json'

export type ItemDaGaleria = { foto: string; titulo: string; detalhe: string; alt: string; foco?: string }

/**
 * Grade de fotos que abrem ampliadas numa só janela, com anterior/próxima,
 * posição, legenda, teclado (Esc e setas) e deslize no toque.
 * O <dialog> modal prende o foco e o devolve à foto de origem ao fechar.
 */
export default function Galeria({ itens, sizes }: { itens: ItemDaGaleria[]; sizes: string }) {
  const janela = useRef<HTMLDialogElement>(null)
  const origem = useRef<HTMLButtonElement[]>([])
  const toque = useRef<number | null>(null)
  const [aberta, setAberta] = useState(-1)
  const n = itens.length
  const atual = itens[Math.max(0, aberta)]

  const inicial = useRef(0)
  const abrir = (i: number) => {
    inicial.current = i
    setAberta(i)
    // Trava a rolagem do fundo sem mexer na posição da página.
    document.documentElement.style.overflow = 'hidden'
    janela.current!.showModal()
  }
  const aoFechar = () => {
    document.documentElement.style.overflow = ''
    origem.current[inicial.current]?.focus({ preventScroll: true }) // volta à foto que foi tocada
    setAberta(-1)
  }
  const ir = (d: number) => setAberta((i) => (i + d + n) % n)

  useEffect(() => {
    const j = janela.current!
    const teclas = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1) }
    }
    j.addEventListener('keydown', teclas)
    return () => j.removeEventListener('keydown', teclas)
  })

  const [w, h] = TAMANHOS[atual.foto as keyof typeof TAMANHOS]
  const seta = (d: number, nome: string, traco: string) => (
    <button type="button" aria-label={nome} onClick={() => ir(d)}
      className="grid size-12 flex-none cursor-pointer place-items-center rounded-full bg-creme/95 text-vinho transition-colors hover:bg-white">
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={traco} /></svg>
    </button>
  )

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
        {itens.map((p, i) => (
          <li key={p.foto}>
            <button type="button" ref={(b) => { if (b) origem.current[i] = b }} onClick={() => abrir(i)}
              aria-label={`Ampliar foto: ${p.titulo}`} className="ampliar group relative block w-full cursor-zoom-in overflow-hidden">
              <Foto foto={p.foto} alt={p.alt} sizes={sizes} className="aspect-[4/5] h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" posicao={p.foco} />
              <span aria-hidden="true" className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-creme/90 text-vinho">
                <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5M10.5 8v5M8 10.5h5" /></svg>
              </span>
            </button>
            <p className="mt-3 text-[1.15rem] leading-tight text-vinho">{p.titulo}</p>
            <p className="legenda mt-1">{p.detalhe}</p>
          </li>
        ))}
      </ul>

      <dialog ref={janela} className="galeria" aria-label={`${atual.titulo}, foto ${aberta + 1} de ${n}`} onClose={aoFechar}
        onClick={(e) => { if (e.target === e.currentTarget) janela.current!.close() }}>
        <div className="flex h-full flex-col">
          <div className="flex flex-none items-center justify-between px-4 pt-3 pb-2 text-creme">
            <p className="rotulo" aria-live="polite">{aberta + 1} de {n}</p>
            <button type="button" autoFocus aria-label="Fechar" onClick={() => janela.current!.close()}
              className="grid size-12 cursor-pointer place-items-center rounded-full bg-creme/95 text-vinho hover:bg-white">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <figure className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 pb-4"
            onTouchStart={(e) => { toque.current = e.touches[0].clientX }}
            onTouchEnd={(e) => {
              if (toque.current === null) return
              const dx = e.changedTouches[0].clientX - toque.current
              toque.current = null
              if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1)
            }}>
            {aberta >= 0 && (
              <img key={atual.foto} src={`./fotos/${atual.foto}.webp`} width={w} height={h} alt={atual.alt}
                className="min-h-0 w-auto max-w-full flex-1 object-contain" />
            )}
            <figcaption className="flex-none text-center text-creme">
              <span className="block text-[1.2rem] leading-tight">{atual.titulo}</span>
              <span className="rotulo mt-1 block text-creme/80">{atual.detalhe}</span>
            </figcaption>
          </figure>
          <div className="flex flex-none justify-center gap-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {seta(-1, 'Foto anterior', 'M19 12H5M11 5.5 4.5 12l6.5 6.5')}
            {seta(1, 'Próxima foto', 'M5 12h14M13 5.5l6.5 6.5-6.5 6.5')}
          </div>
        </div>
      </dialog>
    </>
  )
}
