import Cabecalho from './Cabecalho'
import Historia from './Historia'
import Rodape from './Rodape'
import { WHATSAPP } from './config'

export default function PaginaHistoria() {
  return (
    <>
      <Cabecalho fixo />
      <main className="pt-[72px]">
        <Historia />
        <section className="bg-rosa px-5 py-28 text-center md:py-40">
          <h2 className="titulo mx-auto max-w-[18ch]">O próximo capítulo <em>pode ser a sua festa</em></h2>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a href={WHATSAPP} className="botao botao-cheio">Encomendar pelo WhatsApp</a>
            <a href="index.html#criacoes" className="botao">Ver as criações</a>
          </div>
        </section>
      </main>
      <Rodape />
    </>
  )
}
