import { useEffect, useRef, useState } from 'react'
import { INSTAGRAM, WHATSAPP } from './config'

const SECOES = [['#essencia', 'Essência'], ['historia.html', 'História'], ['#delicias', 'Delícias']]

/** No início, aparece quando a montagem termina. Nas outras páginas, fica sempre visível (`fixo`). */
export default function Cabecalho({ fixo = false }: { fixo?: boolean }) {
  const [visivel, setVisivel] = useState(fixo)
  const menu = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (fixo) return
    const cor = document.querySelector('meta[name="theme-color"]')
    const io = new IntersectionObserver(([e]) => {
      const v = e.isIntersecting || e.boundingClientRect.top < 0
      setVisivel(v)
      cor?.setAttribute('content', v ? '#f7f1e9' : '#a08c78') // barra do navegador acompanha a tela
    }, { rootMargin: '0px 0px -80% 0px' })
    io.observe(document.getElementById('essencia')!)
    return () => io.disconnect()
  }, [fixo])

  return (
    <>
    <header inert={!visivel} className={`fixed inset-x-0 top-0 z-10 border-b border-vinho/15 bg-creme text-vinho transition-transform duration-500 ${visivel ? '' : '-translate-y-full'}`}>
      <div className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-10">
        <button type="button" aria-label="Abrir menu" aria-haspopup="dialog" onClick={() => menu.current!.showModal()}
          className="barrinhas -ml-3 grid size-12 cursor-pointer content-center justify-center gap-[7px]">
          <span /><span /><span />
        </button>
        <a href="index.html" aria-label="Voltar ao início"><img src="./logo-vinho.webp" alt="Valença Delícias Confeitaria" width={240} height={174} className="h-[54px] w-auto" /></a>
        <div className="flex justify-end gap-7">
          <a className="fio hidden py-2 md:block" href={INSTAGRAM}>Instagram</a>
          <a className="fio py-2.5 max-[360px]:text-base" href={WHATSAPP}>Encomendar</a>
        </div>
      </div>
    </header>

    {/* <dialog> já prende o foco, fecha com Esc e devolve o foco ao botão */}
    <dialog ref={menu} aria-label="Menu" className="menu" onClick={(e) => { if (e.target === e.currentTarget) menu.current!.close() }}>
      <div className="flex h-full flex-col px-7 pt-3 pb-10 md:px-10">
        <button type="button" aria-label="Fechar menu" onClick={() => menu.current!.close()} className="-ml-3 grid size-12 cursor-pointer place-items-center">
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
        <nav aria-label="Seções" className="my-auto grid justify-items-start gap-3">
          {SECOES.map(([href, nome]) => (
            <a key={href} href={fixo && href.startsWith('#') ? `index.html${href}` : href} aria-current={fixo && href === 'historia.html' ? 'page' : undefined} onClick={() => menu.current!.close()} className="fio py-1 text-[2.6rem] leading-tight tracking-[-.02em] uppercase">{nome}</a>
          ))}
        </nav>
      </div>
    </dialog>
    </>
  )
}
