import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Ampliavel from './Ampliavel'
import Foto from './Foto'

gsap.registerPlugin(ScrollTrigger)

/** Trabalhos reais publicados no Instagram; legendas tiradas das próprias postagens. */
const PERSONALIZADOS = [
  { foto: 'sonia', titulo: 'Aniversário de 70 anos', detalhe: 'Flores naturais e números dourados', alt: 'Bolo rosa com flores naturais, o nome Sonia e o número 70 em dourado' },
  { foto: 'dezesseis', titulo: 'Aniversário de 16 anos', detalhe: 'Coração dourado, rosas e brilho', alt: 'Bolo rosa com topo de coração dourado, rosas de papel e o número 16' },
  { foto: 'flores', titulo: 'Flores naturais', detalhe: 'Toque dourado na lateral', alt: 'Bolo rosado com flores naturais e detalhe dourado' },
  { foto: 'estrelas', titulo: 'Estrelas e pérolas', detalhe: 'Acabamento riscado em rosa', alt: 'Bolo rosa com estrelas douradas e pérolas' },
]

const ESCOLHAS = ['Sabor da massa e do recheio', 'Acabamento e cores', 'Número de pessoas', 'Tema da festa']

export default function Essencia() {
  const publicos = useRef<HTMLUListElement>(null)

  // Cada palavra acende quando chega ao meio da tela.
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      for (const li of publicos.current!.children) {
        gsap.fromTo(li, { opacity: 0.25 }, {
          opacity: 1, ease: 'none',
          scrollTrigger: { trigger: li, start: 'top 85%', end: 'top 60%', scrub: true },
        })
      }
    })
    return () => mm.revert()
  }, [])

  return (
    <>
      <section id="criacoes" className="bg-creme px-5 pt-20 pb-20 md:px-10 md:pt-28 md:pb-28">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="titulo">Criações únicas. <em>Para momentos únicos.</em></h2>
            <p className="texto mt-6">Cada bolo é pensado para celebrar a sua história, do sabor aos pequenos detalhes.</p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-16 md:grid-cols-4 md:gap-x-6">
            {PERSONALIZADOS.map((p) => (
              <li key={p.foto}>
                <Ampliavel foto={p.foto} alt={p.alt} sizes="(min-width: 768px) 25vw, 50vw" className="aspect-[4/5] h-auto w-full object-cover" />
                <p className="mt-3 text-[1.15rem] leading-tight text-vinho">{p.titulo}</p>
                <p className="legenda mt-1">{p.detalhe}</p>
              </li>
            ))}
          </ul>
          <div className="mt-14 border-t border-vinho/15 pt-10 text-center md:mt-20">
            <p className="text-[1.3rem] text-vinho">No pedido, você escolhe</p>
            <ul className="rotulo mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 text-chocolate/85">
              {ESCOLHAS.map((e) => <li key={e}>{e}</li>)}
            </ul>
            <a href="#encomenda" className="botao botao-cheio mt-9">Solicitar orçamento de um bolo personalizado</a>
          </div>
        </div>
      </section>

      <section id="adaptadas" className="bg-vinho px-5 py-20 text-center text-creme md:py-28">
        <p className="rotulo text-rosa">Opções adaptadas</p>
        <h2 className="mt-4 text-[1.6rem] leading-snug md:text-[2.1rem]">Também fazemos doces para</h2>
        <ul ref={publicos} className="mt-4 text-[clamp(2.4rem,8vw,5.2rem)] leading-[1.05] tracking-[-.02em]">
          <li>intolerantes,</li>
          <li>celíacos</li>
          <li className="text-rosa italic">e diabéticos</li>
        </ul>
      </section>

      <section className="grid bg-creme md:grid-cols-2">
        <Foto foto="diet-2019" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-square h-auto w-full object-cover"
          alt="Bolo branco decorado com flores verde-água" />
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center md:px-16">
          <h2 className="titulo !text-[clamp(1.9rem,3vw,2.7rem)]">A sua restrição <em>entra na receita</em></h2>
          <div className="pontos my-7 text-vinho" />
          <p className="texto">Este bolo é de 2019: diet, sem adição de açúcar. Naquela época a confeitaria já fazia também bolos sem lactose.</p>
          <p className="texto mt-3">Cada adaptação é combinada no pedido. Pergunte quais ingredientes entram e quais cuidados a cozinha tem com contato cruzado.</p>
          <p className="legenda mt-5 max-w-[30rem]">Você pode informar a restrição no pedido de orçamento, mais abaixo.</p>
        </div>
      </section>
    </>
  )
}
