import { INSTAGRAM, WHATSAPP } from './config'

export default function Rodape() {
  return (
    <footer className="renda bg-vinho px-5 pt-20 pb-14 text-center text-creme [--onda:var(--color-vinho)]">
      <img src="./logo-claro.webp" alt="Valença Delícias Confeitaria" width={540} height={391} loading="lazy" decoding="async" className="mx-auto h-auto w-40" />
      <div className="pontos my-8 text-dourado" />
      <p>Aracaju, Sergipe</p>
      <p className="mt-3 flex justify-center gap-8">
        <a className="fio py-2" href={INSTAGRAM}>Instagram</a>
        <a className="fio py-2" href={WHATSAPP}>WhatsApp</a>
      </p>
    </footer>
  )
}
