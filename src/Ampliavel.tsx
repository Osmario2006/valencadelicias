import { useRef } from 'react'
import Foto from './Foto'
import TAMANHOS from './fotos.json'

/** Foto que abre maior ao toque. O <dialog> fecha com Esc, com o botão ou tocando fora. */
export default function Ampliavel({ foto, alt, sizes, className }: { foto: string; alt: string; sizes: string; className?: string }) {
  const caixa = useRef<HTMLDialogElement>(null)
  const [w, h] = TAMANHOS[foto as keyof typeof TAMANHOS]
  return (
    <>
      <button type="button" onClick={() => caixa.current!.showModal()} aria-label={`Ampliar foto: ${alt}`} className="block w-full cursor-zoom-in">
        <Foto foto={foto} alt="" sizes={sizes} className={className} />
      </button>
      <dialog ref={caixa} className="ampliada" aria-label={alt} onClick={() => caixa.current!.close()}>
        <img src={`./fotos/${foto}.webp`} width={w} height={h} alt={alt} loading="lazy" className="block h-auto max-h-[86dvh] w-auto max-w-full" />
        <button type="button" className="botao botao-claro mx-auto mt-3 flex !min-w-0" onClick={() => caixa.current!.close()}>Fechar</button>
      </dialog>
    </>
  )
}
