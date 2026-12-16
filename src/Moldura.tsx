/**
 * Moldura oval em traço de gravura: ramos de folhas (do selo da marca),
 * um morango no topo e um laço embaixo. Desenhada por código, sem imagem.
 */
const CX = 150, CY = 205, RX = 122, RY = 163
const FOLHAS = 21

const n = (v: number) => v.toFixed(1)

/** Ponto e direção do ramo; `t` vai de 0 (laço) a 1 (morango). `lado` 1 = direita, -1 = esquerda. */
function noRamo(t: number, lado: number) {
  const a = Math.PI / 2 - (0.07 + t * 0.85) * Math.PI
  const x = CX + lado * RX * Math.cos(a), y = CY + RY * Math.sin(a)
  const ang = (Math.atan2(-RY * Math.cos(a), lado * RX * Math.sin(a)) * 180) / Math.PI
  return { x, y, ang }
}

function Folha({ x, y, ang, s }: { x: number; y: number; ang: number; s: number }) {
  return (
    <g transform={`translate(${n(x)} ${n(y)}) rotate(${n(ang)}) scale(${s.toFixed(2)})`}>
      <path d="M0 0C5-8 16-9 27-1C17 6 6 6 0 0Z" fill="var(--color-rosa)" />
      <path d="M0 0C9-2 17-2 25-1M8-1.6l5-3.6M13-2l5-3M8-1l5 3.2M13-1.4l5 2.6" strokeWidth=".6" />
    </g>
  )
}

function Ramo({ lado }: { lado: number }) {
  return (
    <>
      {Array.from({ length: FOLHAS }, (_, i) => {
        const t = i / (FOLHAS - 1)
        const { x, y, ang } = noRamo(t, lado)
        const s = 0.98 - 0.22 * t
        return (
          <g key={i}>
            <Folha x={x} y={y} ang={ang + lado * 40} s={s} />
            <Folha x={x} y={y} ang={ang - lado * 24} s={s * 0.8} />
          </g>
        )
      })}
      {[0.16, 0.34, 0.52, 0.7, 0.88].map((t) => {
        const { x, y } = noRamo(t, lado)
        const fx = x + (x - CX) * 0.17, fy = y + (y - CY) * 0.13
        return <g key={t}><path d={`M${n(x)} ${n(y)}L${n(fx)} ${n(fy)}`} /><circle cx={n(fx)} cy={n(fy)} r="2.9" fill="var(--color-rosa)" /></g>
      })}
    </>
  )
}

/** Desenho único na página; cada quadro só o referencia. */
export function DesenhoDaMoldura() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <clipPath id="oval"><ellipse cx={CX} cy={CY} rx="102" ry="142" /></clipPath>
      <symbol id="moldura" viewBox="0 0 300 400" overflow="visible">
        <g fill="none" stroke="currentColor" strokeWidth=".95" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx={CX} cy={CY} rx="103" ry="143" strokeWidth="2.6" />
          <ellipse cx={CX} cy={CY} rx="108" ry="148" strokeWidth=".8" />
          <ellipse cx={CX} cy={CY} rx={RX} ry={RY} strokeWidth="1.1" />
          <Ramo lado={1} /><Ramo lado={-1} />

          {/* Morango */}
          <g transform="translate(150 33) scale(1.25)" fill="var(--color-rosa)">
            <path d="M0 19C-10 12-15 3-12-4C-8-10 8-10 12-4C15 3 10 12 0 19Z" strokeWidth="1.1" />
            <path d="M-6 1v2M0-1v2M6 1v2M-3 6v2M3 6v2M0 11v2M-9-2v1.5M9-2v1.5" />
            <path d="M0-7C-4-4-9-4-12-7C-9-10-5-11-2-9C-3-12-2-15 0-17C2-15 3-12 2-9C5-11 9-10 12-7C9-4 4-4 0-7Z" />
          </g>

          {/* Laço */}
          <g transform="translate(150 369)" fill="var(--color-rosa)" strokeWidth="1.1">
            <path d="M-3 3C-12 10-17 18-30 25L-26 17L-35 16C-23 12-14 6-5-1Z" />
            <path d="M3 3C12 10 17 18 30 25L26 17L35 16C23 12 14 6 5-1Z" />
            <path d="M0 0C-9-13-27-17-33-9C-38 0-24 9 0 1Z" /><path d="M0 0C9-13 27-17 33-9C38 0 24 9 0 1Z" />
            <path d="M-5-1C-13-7-22-10-28-7M5-1C13-7 22-10 28-7M-7 1C-15 3-22 3-27 0M7 1C15 3 22 3 27 0" strokeWidth=".6" />
            <ellipse cx="0" cy="0" rx="5.5" ry="6" />
          </g>
        </g>
      </symbol>
    </svg>
  )
}

export function Quadro({ foto, alt }: { foto: string; alt: string }) {
  return (
    <svg viewBox="0 0 300 400" role="img" aria-label={alt} className="block h-auto w-full overflow-visible text-[#96703c]">
      <image href={`./fotos/${foto}.webp`} x={CX - 109} y={CY - 145.5} width="218" height="291" preserveAspectRatio="xMidYMid slice" clipPath="url(#oval)" />
      <use href="#moldura" width="300" height="400" />
    </svg>
  )
}
