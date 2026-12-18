import { useEffect, useMemo, useState } from 'react'
import { NATAL_ATE, WHATSAPP, WHATSAPP_NUMERO } from './config'

const OCASIOES = ['Aniversário', 'Casamento', 'Chá revelação', 'Confraternização', 'Data comemorativa', 'Outra']
const VAZIO = { ocasiao: '', data: '', pessoas: '', sabor: '', restricao: '', obs: '' }

/** Formata 2026-12-24 como 24/12/2026, sem passar por fuso horário. */
const dataBr = (d: string) => d.split('-').reverse().join('/')
const hoje = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Pré-encomenda: monta a mensagem para a pessoa revisar e mandar pelo WhatsApp. Nada é enviado pelo site. */
export default function Encomenda() {
  const [f, setF] = useState(VAZIO)
  const [aviso, setAviso] = useState('')
  const [natal, setNatal] = useState(false)
  const [minimo, setMinimo] = useState<string>()

  useEffect(() => {
    setNatal(new Date() < NATAL_ATE)
    setMinimo(hoje())
    // Botão "Encomendar este" das delícias preenche o sabor.
    const escolher = (e: Event) => setF((v) => ({ ...v, sabor: (e as CustomEvent<string>).detail }))
    addEventListener('escolher-produto', escolher)
    return () => removeEventListener('escolher-produto', escolher)
  }, [])

  const mensagem = useMemo(() => {
    const linhas = [
      'Olá, Amanda! Vim pelo site e gostaria de um orçamento.',
      f.ocasiao && `Ocasião: ${f.ocasiao}`,
      f.data && `Data: ${dataBr(f.data)}`,
      f.pessoas && `Pessoas: ${f.pessoas}`,
      f.sabor && `Sabor ou tema: ${f.sabor}`,
      f.restricao && `Restrição alimentar: ${f.restricao}`,
      f.obs && `Observações: ${f.obs}`,
    ]
    return linhas.filter(Boolean).join('\n')
  }, [f])

  const campo = (k: keyof typeof VAZIO) => ({
    id: `pedido-${k}`, name: k, value: f[k],
    onChange: (e: { target: { value: string } }) => { setF((v) => ({ ...v, [k]: e.target.value })); setAviso('') },
  })

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (WHATSAPP_NUMERO) {
      // Abre a conversa com a confeitaria já com o pedido escrito; a pessoa só confere e envia.
      navigator.clipboard?.writeText(mensagem).catch(() => {}) // reserva, caso o app não receba o texto
      setAviso('Abrindo a conversa com o pedido escrito. É só conferir e tocar em enviar.')
      location.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`
      return
    }
    try {
      await navigator.clipboard.writeText(mensagem)
      setAviso('Mensagem copiada. No WhatsApp, cole na conversa, revise e envie.')
    } catch {
      setAviso('Não foi possível copiar sozinho. Selecione a mensagem abaixo, copie e cole no WhatsApp.')
      document.getElementById('pedido-mensagem')?.focus()
      return
    }
    window.open(WHATSAPP, '_blank', 'noopener')
  }

  return (
    <section id="encomenda" className="bg-creme px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="titulo">Qual vai ser a próxima <em>comemoração?</em></h2>
          <p className="texto mt-6">
            {natal ? 'Encomendas de Natal até 21 de dezembro, em Aracaju. ' : 'Bolos e doces sob encomenda, em Aracaju. '}
            Fale direto pelo WhatsApp ou monte o pedido abaixo.
          </p>
          <a href={WHATSAPP} className="botao botao-cheio mt-8">Conversar pelo WhatsApp</a>
        </div>

        <form onSubmit={enviar} className="mt-14 grid gap-x-6 gap-y-5 border-t border-vinho/20 pt-12 md:grid-cols-2">
          <h3 className="text-[1.6rem] leading-tight text-vinho md:col-span-2">Pedido de orçamento</h3>
          <p className="legenda -mt-2 md:col-span-2">Nada é confirmado nem pago aqui. Disponibilidade e valor são combinados pelo WhatsApp. Preencha só o que já souber: a mensagem abre na conversa com a confeitaria para você conferir antes de enviar.</p>
          <label className="campo"><span>Ocasião</span>
            <select {...campo('ocasiao')}><option value="">Escolha</option>{OCASIOES.map((o) => <option key={o}>{o}</option>)}</select>
          </label>
          <label className="campo"><span>Data da festa</span><input type="date" min={minimo} {...campo('data')} /></label>
          <label className="campo"><span>Número de pessoas</span><input type="number" inputMode="numeric" min="1" {...campo('pessoas')} /></label>
          <label className="campo"><span>Sabor ou tema</span><input type="text" autoComplete="off" {...campo('sabor')} /></label>
          <label className="campo md:col-span-2"><span>Restrição alimentar</span><input type="text" placeholder="Ex.: sem lactose, sem açúcar" {...campo('restricao')} /></label>
          <label className="campo md:col-span-2"><span>Observações</span><textarea rows={3} {...campo('obs')} /></label>
          <label className="campo md:col-span-2"><span>Mensagem que será enviada</span>
            <textarea id="pedido-mensagem" readOnly rows={Math.max(3, mensagem.split('\n').length)} value={mensagem} className="!bg-creme" />
          </label>
          <div className="flex flex-col items-center gap-3 md:col-span-2">
            <button type="submit" className="botao botao-cheio cursor-pointer">{WHATSAPP_NUMERO ? 'Abrir o pedido no WhatsApp' : 'Copiar pedido e abrir o WhatsApp'}</button>
            <p role="status" className="legenda min-h-[1.5em] text-center">{aviso}</p>
          </div>
        </form>
      </div>
    </section>
  )
}
