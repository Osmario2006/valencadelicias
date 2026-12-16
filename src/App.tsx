import Cabecalho from './Cabecalho'
import Essencia from './Essencia'
import Historia from './Historia'
import MontagemDoBolo from './MontagemDoBolo'
import { INSTAGRAM, NATAL_ATE, WHATSAPP } from './config'

const CRIACOES = [
  { foto: 'natal', nome: 'Chocolate, morango e brigadeiro', alt: 'Bolo de chocolate com morangos e brigadeiros no topo' },
  { foto: 'castanha', nome: 'Crocante de castanha de caju com morango', alt: 'Bolo branco com castanha de caju e morangos' },
  { foto: 'morango-do-amor', nome: 'Morango do amor', alt: 'Morangos do amor em forminhas, um deles cortado ao meio' },
]

export default function App() {
  const natal = new Date() < NATAL_ATE
  return (
    <>
      <Cabecalho />
      <main>
        <MontagemDoBolo />
        <Essencia />
        <Historia />

        <section id="delicias" className="bg-creme pt-24 pb-24 text-center md:px-10 md:pt-36 md:pb-40">
          <h2 className="titulo">Delícias <em>da casa</em></h2>
          <ul className="mt-12 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-3 md:mt-16 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0">
            {CRIACOES.map((c) => (
              <li key={c.foto} className="w-[78vw] max-w-sm flex-none snap-start md:w-auto md:max-w-none">
                <img src={`./fotos/${c.foto}.webp`} alt={c.alt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                <p className="mx-auto mt-5 max-w-[22ch] text-[1.35rem] leading-snug text-vinho">{c.nome}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-rosa px-5 py-28 text-center md:py-44">
          <h2 className="titulo mx-auto max-w-[18ch]">Qual vai ser a próxima <em>comemoração?</em></h2>
          <p className="texto mt-8">
            {natal ? 'Encomendas de Natal até 21 de dezembro, em Aracaju.' : 'Bolos e doces sob encomenda, em Aracaju.'}
          </p>
          <a href={WHATSAPP} className="botao mt-10">Encomendar pelo WhatsApp</a>
        </section>
      </main>

      <footer className="renda bg-vinho px-5 pt-20 pb-14 text-center text-creme [--onda:var(--color-vinho)]">
        <img src="./logo-claro.webp" alt="Valença Delícias Confeitaria" width={835} height={605} loading="lazy" className="mx-auto h-auto w-40" />
        <div className="pontos my-8 text-dourado" />
        <p>Aracaju, Sergipe</p>
        <p className="mt-3 flex justify-center gap-8">
          <a className="fio py-2" href={INSTAGRAM}>Instagram</a>
          <a className="fio py-2" href={WHATSAPP}>WhatsApp</a>
        </p>
      </footer>
    </>
  )
}
