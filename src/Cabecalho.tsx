import { useEffect, useRef, useState } from 'react'
import { INSTAGRAM, WHATSAPP } from './config'

const SECOES = [
  ['#criacoes', 'Criações'],
  ['#adaptadas', 'Opções adaptadas'],
  ['#delicias', 'Delícias da casa'],
  ['historia.html', 'Nossa história'],
  ['#encomenda', 'Pedir orçamento'],
] as const
const NO_TOPO = [SECOES[0], SECOES[2], SECOES[3]]

/** O botão de menu da abertura também abre este menu. */
export const abrirMenu = () => dispatchEvent(new Event('abrir-menu'))

/** No início, aparece quando a abertura termina. Nas outras páginas, fica sempre visível (`fixo`). */
export default function Cabecalho({ fixo = false }: { fixo?: boolean }) {
  const [visivel, setVisivel] = useState(fixo)
  const menu = useRef<HTMLDialogElement>(null)
  const destino = (href: string) => (fixo && href.startsWith('#') ? `index.html${href}` : href)

  useEffect(() => {
    const abrir = () => menu.current!.showModal()
    addEventListener('abrir-menu', abrir)
    if (fixo) return () => removeEventListener('abrir-menu', abrir)
    const cor = document.querySelector('meta[name="theme-color"]')
    // A barra aparece quando a abertura deixa de cobrir a linha logo abaixo dela (80 px do topo).
    // Funciona também em saltos longos, como voltar direto ao início.
    let io: IntersectionObserver | undefined
    const observar = () => {
      io?.disconnect()
      io = new IntersectionObserver(([e]) => {
        const v = !e.isIntersecting
        setVisivel(v)
        cor?.setAttribute('content', v ? '#f7f2ea' : '#a08c78') // barra do navegador acompanha a tela
      }, { rootMargin: `-80px 0px -${Math.max(0, innerHeight - 81)}px 0px` })
      io.observe(document.getElementById('abertura')!)
    }
    observar()
    addEventListener('resize', observar)
    return () => { io?.disconnect(); removeEventListener('resize', observar); removeEventListener('abrir-menu', abrir) }
  }, [fixo])

  return (
    <>
    <header inert={!visivel} className={`fixed inset-x-0 top-0 z-10 border-b border-vinho/15 bg-creme text-vinho transition-transform duration-500 ${visivel ? '' : '-translate-y-full'}`}>
      <div className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-5 max-[380px]:px-4 md:px-10">
        <div className="flex items-center gap-7">
          <button type="button" aria-label="Abrir menu" aria-haspopup="dialog" onClick={() => menu.current!.showModal()}
            className="barrinhas -ml-3 grid size-12 cursor-pointer content-center justify-center gap-[7px] lg:hidden">
            <span /><span /><span />
          </button>
          <nav aria-label="Principal" className="rotulo hidden gap-7 lg:flex">
            {NO_TOPO.map(([href, nome]) => (
              <a key={href} href={destino(href)} aria-current={fixo && href === 'historia.html' ? 'page' : undefined} className="fio py-3">{nome}</a>
            ))}
          </nav>
        </div>
        <a href="index.html" aria-label="Voltar ao início"><img src="./logo-vinho.webp" alt="Valença Delícias Confeitaria" width={240} height={174} className="h-[54px] w-auto max-[380px]:h-11" /></a>
        <div className="rotulo flex items-center justify-end gap-6">
          <a className="fio hidden py-3 lg:block" href={INSTAGRAM}>Instagram</a>
          <a className="botao botao-cheio !min-h-11 !min-w-0 !px-4 max-[380px]:!px-3 max-[380px]:!text-[.85rem] md:!px-5" href={destino('#encomenda')}>Encomendar</a>
        </div>
      </div>
    </header>

    {/* <dialog> já prende o foco, fecha com Esc e devolve o foco ao botão */}
    <dialog ref={menu} aria-label="Menu" className="menu" onClick={(e) => { if (e.target === e.currentTarget) menu.current!.close() }}>
      <div className="flex h-full flex-col px-7 pt-3 pb-10 md:px-10">
        <button type="button" aria-label="Fechar menu" autoFocus onClick={() => menu.current!.close()} className="-ml-3 grid size-12 cursor-pointer place-items-center">
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
        <nav aria-label="Seções" className="my-auto grid justify-items-start gap-2">
          {SECOES.map(([href, nome]) => (
            <a key={href} href={destino(href)} aria-current={fixo && href === 'historia.html' ? 'page' : undefined} onClick={() => menu.current!.close()}
              className="fio py-1.5 text-[2.1rem] leading-tight tracking-[-.01em]">{nome}</a>
          ))}
        </nav>
        <div className="rotulo flex gap-6">
          <a className="fio py-2" href={INSTAGRAM}>Instagram</a>
          <a className="fio py-2" href={WHATSAPP}>WhatsApp</a>
        </div>
      </div>
    </dialog>
    </>
  )
}
