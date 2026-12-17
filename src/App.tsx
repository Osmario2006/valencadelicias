import { useEffect, useState } from 'react'
import Cabecalho from './Cabecalho'
import Essencia from './Essencia'
import Foto from './Foto'
import MontagemDoBolo from './MontagemDoBolo'
import Rodape from './Rodape'
import { NATAL_ATE, WHATSAPP } from './config'

const CRIACOES = [
  { foto: 'natal', nome: 'Chocolate, morango e brigadeiro', alt: 'Bolo de chocolate com morangos e brigadeiros no topo' },
  { foto: 'castanha', nome: 'Crocante de castanha de caju com morango', alt: 'Bolo branco com castanha de caju e morangos' },
  { foto: 'morango-do-amor', nome: 'Morango do amor', alt: 'Morangos do amor em forminhas, um deles cortado ao meio' },
]

export default function App() {
  // Quem chega da página História por um link com #seção: o conteúdo só existe depois do React.
  useEffect(() => {
    const alvo = location.hash && document.getElementById(location.hash.slice(1))
    if (alvo) alvo.scrollIntoView({ behavior: 'instant' })
  }, [])

  // A página já vem pronta do servidor; o prazo é conferido no aparelho de quem abre.
  const [natal, setNatal] = useState(false)
  useEffect(() => setNatal(new Date() < NATAL_ATE), [])
  return (
    <>
      <Cabecalho />
      <main>
        <MontagemDoBolo />
        <Essencia />

        <section className="grid bg-rosa md:grid-cols-2">
          <div className="flex flex-col items-center justify-center px-6 py-24 text-center md:px-16">
            <h2 className="titulo">Conheça a Valença <em>e nossa história</em></h2>
            <p className="texto mt-7 !max-w-[26rem]">De uma fornada de cupcakes, em 2017, até a volta para Aracaju.</p>
            <a href="historia.html" className="botao mt-10">Ler nossa história</a>
          </div>
          <Foto foto="amanda" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/5] h-auto w-full object-cover md:aspect-square"
            alt="Amanda Valença na barraca da confeitaria, no Festival Empreender Sergipe" />
        </section>

        <section id="delicias" className="bg-creme pt-24 pb-24 text-center md:px-10 md:pt-36 md:pb-40">
          <h2 className="titulo">Delícias <em>da casa</em></h2>
          <ul className="mt-12 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-3 md:mt-16 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0">
            {CRIACOES.map((c) => (
              <li key={c.foto} className="w-[78vw] max-w-sm flex-none snap-start md:w-auto md:max-w-none">
                <Foto foto={c.foto} alt={c.alt} sizes="(min-width: 768px) 33vw, 78vw" className="aspect-[4/5] w-full object-cover" />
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

      <Rodape />
    </>
  )
}
