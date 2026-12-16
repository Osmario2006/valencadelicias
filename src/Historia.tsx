import { useEffect, useRef, useState } from 'react'
import { HISTORIA } from './config'

export default function Historia() {
  const lista = useRef<HTMLOListElement>(null)
  const [ativo, setAtivo] = useState(0)

  useEffect(() => {
    const itens = [...lista.current!.children]
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setAtivo(itens.indexOf(e.target))
    }, { rootMargin: '-50% 0px -50% 0px' })
    itens.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [])

  return (
    <section id="historia">
      <div className="bg-rosa px-5 py-24 text-center md:py-36">
        <h2 className="titulo mx-auto max-w-[18ch]">Uma história que foi longe <em>e voltou</em></h2>
      </div>
      <div className="md:grid md:grid-cols-2">
        {/* Computador: a foto ocupa meia tela, fica presa e troca conforme o capítulo */}
        <div className="hidden md:block">
          <div className="sticky top-[72px] h-[calc(100svh-72px)] overflow-hidden bg-rosa">
            {HISTORIA.map((c, i) => (
              <img key={c.foto} src={`./fotos/${c.foto}.webp`} alt={i === ativo ? c.alt : ''} loading="lazy"
                className={`absolute inset-0 size-full object-cover object-left transition-[opacity,scale] duration-1000 ${i === ativo ? '' : i < ativo ? 'opacity-0' : 'scale-105 opacity-0'}`} />
            ))}
          </div>
        </div>
        <ol ref={lista}>
          {HISTORIA.map((c) => (
            <li key={c.quando} className="text-center md:flex md:min-h-[calc(100svh-72px)] md:flex-col md:justify-center md:px-16">
              <img src={`./fotos/${c.foto}.webp`} alt={c.alt} loading="lazy" className="aspect-[4/5] w-full object-cover object-left md:hidden" />
              <div className="px-6 py-14 md:p-0">
                <p className="text-[5.5rem] leading-none tracking-[-.03em] text-morango lining-nums md:text-[8.5rem]">{c.quando}</p>
                <div className="pontos my-6 text-vinho" />
                <h3 className="text-[1.7rem] leading-tight text-balance tracking-[-.01em] text-vinho uppercase md:text-[2rem]">{c.titulo}</h3>
                <p className="texto mt-4 !max-w-[28rem]">{c.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
