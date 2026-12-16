import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { WHATSAPP } from './config'

gsap.registerPlugin(ScrollTrigger)

export default function Essencia() {
  const publicos = useRef<HTMLUListElement>(null)

  // Cada palavra acende quando chega ao meio da tela.
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      for (const li of publicos.current!.children) {
        gsap.fromTo(li, { opacity: 0.22 }, {
          opacity: 1, ease: 'none',
          scrollTrigger: { trigger: li, start: 'top 82%', end: 'top 52%', scrub: true },
        })
      }
    })
    return () => mm.revert()
  }, [])

  return (
    <>
      <section id="essencia" className="renda bg-rosa px-5 pt-32 pb-20 text-center [--onda:var(--color-rosa)] md:pt-48 md:pb-32">
        <h1 className="titulo mx-auto max-w-[20ch]">Trabalhamos com produtos personalizados <em>e exclusivos</em></h1>
        <p className="texto mt-8">O nome, a idade, as flores, o tema da festa. Cada bolo é pensado para quem vai soprar a vela.</p>
        <a href={WHATSAPP} className="botao mt-10">Encomendar</a>
      </section>

      <div className="grid grid-cols-2">
        <img src="./fotos/sonia.webp" width={799} height={988} loading="lazy" className="aspect-[4/5] h-auto w-full object-cover md:aspect-square"
          alt="Bolo rosa com flores naturais, o nome Sonia e o número 70 em dourado" />
        <img src="./fotos/estrelas.webp" width={796} height={798} loading="lazy" className="aspect-[4/5] h-auto w-full object-cover md:aspect-square"
          alt="Bolo rosa com estrelas douradas e pérolas" />
      </div>

      <section className="bg-vinho px-5 py-24 text-center text-creme md:py-40">
        <h2 className="text-2xl md:text-[2rem]">Também somos especializados em delícias para</h2>
        <ul ref={publicos} className="mt-6 text-[clamp(2.9rem,11.5vw,10rem)] leading-[.98] tracking-[-.03em] uppercase md:mt-8">
          <li>Intolerantes</li>
          <li>Celíacos</li>
          <li className="text-rosa normal-case italic">e diabéticos</li>
        </ul>
      </section>

      <section className="grid bg-creme md:grid-cols-2">
        <img src="./fotos/diet-2019.webp" width={799} height={798} loading="lazy" className="aspect-square h-auto w-full object-cover"
          alt="Bolo branco decorado com flores verde-água" />
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center md:px-16">
          <h2 className="titulo !text-[clamp(1.9rem,3vw,2.9rem)]">A sua restrição <em>entra na receita</em></h2>
          <div className="pontos my-8 text-vinho" />
          <p className="texto">Este bolo é de 2019: diet, sem adição de açúcar. Naquela época a confeitaria já fazia também bolos sem lactose.</p>
          <p className="texto mt-3">Na hora de encomendar, conte o que você não pode comer.</p>
        </div>
      </section>
    </>
  )
}
