import TAMANHOS from './fotos.json'

type Nome = keyof typeof TAMANHOS
type Props = { foto: string; alt: string; sizes: string; className?: string; adiantada?: boolean; posicao?: string }

/** Foto em dois tamanhos: o celular baixa só o que a tela dele consegue mostrar. */
/** `posicao`: ponto focal do recorte (object-position), para não cortar a decoração. */
export default function Foto({ foto, alt, sizes, className, adiantada, posicao }: Props) {
  const [w, h] = TAMANHOS[foto as Nome]
  return (
    <img src={`./fotos/${foto}.webp`} srcSet={`./fotos/${foto}-480.webp 480w, ./fotos/${foto}.webp ${w}w`} sizes={sizes}
      width={w} height={h} alt={alt} className={className} decoding={adiantada ? 'sync' : 'async'} loading={adiantada ? 'eager' : 'lazy'} fetchPriority={adiantada ? 'high' : 'auto'} style={posicao ? { objectPosition: posicao } : undefined} />
  )
}
