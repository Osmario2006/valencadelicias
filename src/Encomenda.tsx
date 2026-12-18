import { useEffect, useMemo, useState } from 'react'
import { NATAL_ATE, WHATSAPP, WHATSAPP_NUMERO } from './config'

const OCASIOES = ['Aniversário', 'Casamento', 'Chá revelação', 'Confraternização', 'Data comemorativa', 'Outra']
/** Mesmos nomes da vitrine: escolher lá preenche aqui. */
export const PRODUTOS = ['Bolo personalizado', 'Chocolate, morango e brigadeiro', 'Crocante de castanha de caju com morango', 'Morango do amor', 'Outro']
const VAZIO = { ocasiao: '', data: '', pessoas: '', produto: '', sabor: '', restricao: '', obs: '' }
type Pedido = typeof VAZIO
const RASCUNHO = 'pedido-rascunho'

/** 2026-12-24 vira 24/12/2026, sem passar por fuso horário. */
const dataBr = (d: string) => d.split('-').reverse().join('/')
const hoje = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function erros(f: Pedido, minimo?: string) {
  const e: Partial<Record<keyof Pedido, string>> = {}
  if (f.pessoas && !/^[1-9]\d{0,3}$/.test(f.pessoas)) e.pessoas = 'Use um número inteiro, a partir de 1.'
  if (f.data && minimo && f.data < minimo) e.data = 'Escolha uma data a partir de hoje.'
  return e
}

/** Pré-encomenda: monta a mensagem para a pessoa conferir e mandar pelo WhatsApp. Nada é enviado pelo site. */
export default function Encomenda() {
  const [f, setF] = useState<Pedido>(VAZIO)
  const [tocado, setTocado] = useState<Partial<Record<keyof Pedido, boolean>>>({})
  const [aviso, setAviso] = useState('')
  const [natal, setNatal] = useState(false)
  const [minimo, setMinimo] = useState<string>()

  useEffect(() => {
    setNatal(new Date() < NATAL_ATE)
    setMinimo(hoje())
    // Rascunho só neste aparelho e nesta aba: quem vai ao WhatsApp e volta encontra tudo preenchido.
    try {
      const salvo = sessionStorage.getItem(RASCUNHO)
      if (salvo) setF({ ...VAZIO, ...JSON.parse(salvo) })
    } catch { /* sem armazenamento: segue em branco */ }
    // "Pedir orçamento deste", na vitrine, troca só o produto.
    const escolher = (e: Event) => setF((v) => ({ ...v, produto: (e as CustomEvent<string>).detail }))
    addEventListener('escolher-produto', escolher)
    return () => removeEventListener('escolher-produto', escolher)
  }, [])

  useEffect(() => {
    try { sessionStorage.setItem(RASCUNHO, JSON.stringify(f)) } catch { /* ignora */ }
  }, [f])

  const problemas = erros(f, minimo)
  const mensagem = useMemo(() => [
    'Olá, Amanda! Vim pelo site e gostaria de um orçamento.',
    f.ocasiao && `Ocasião: ${f.ocasiao}`,
    f.data && !problemas.data && `Data: ${dataBr(f.data)}`,
    f.pessoas && !problemas.pessoas && `Pessoas: ${f.pessoas}`,
    f.produto && `Produto: ${f.produto}`,
    f.sabor && `Sabor, tema ou preferências: ${f.sabor}`,
    f.restricao && `Restrição alimentar: ${f.restricao}`,
    f.obs && `Observações: ${f.obs}`,
  ].filter(Boolean).join('\n'), [f, problemas.data, problemas.pessoas])

  const campo = (k: keyof Pedido) => ({
    id: `pedido-${k}`, name: k, value: f[k],
    'aria-invalid': tocado[k] && problemas[k] ? true : undefined,
    'aria-describedby': problemas[k] ? `erro-${k}` : undefined,
    onBlur: () => setTocado((t) => ({ ...t, [k]: true })),
    onChange: (e: { target: { value: string } }) => { setF((v) => ({ ...v, [k]: e.target.value })); setAviso('') },
  })
  const erro = (k: keyof Pedido) => tocado[k] && problemas[k] && <span id={`erro-${k}`} className="rotulo !text-[.82rem] text-morango">{problemas[k]}</span>

  const copiar = async () => {
    try { await navigator.clipboard.writeText(mensagem); return true } catch { return false }
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (Object.keys(problemas).length) {
      setTocado({ pessoas: true, data: true })
      setAviso('Confira o campo destacado antes de continuar.')
      return
    }
    if (WHATSAPP_NUMERO) {
      void copiar() // reserva, caso o app não receba o texto
      setAviso('Abrindo a conversa com o pedido escrito. Confira e toque em enviar.')
      location.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`
      return
    }
    if (await copiar()) {
      setAviso('Mensagem copiada. No WhatsApp, cole na conversa, confira e envie.')
      window.open(WHATSAPP, '_blank', 'noopener')
    } else {
      setAviso('Não foi possível copiar sozinho. Selecione a mensagem acima, copie e cole no WhatsApp.')
      document.getElementById('pedido-mensagem')?.focus()
    }
  }

  const copiarSo = async () => setAviso(await copiar() ? 'Mensagem copiada.' : 'Não foi possível copiar. Selecione a mensagem e copie manualmente.')

  const bloco = 'grid gap-x-6 gap-y-5 border-t border-vinho/15 pt-7 md:grid-cols-2'
  const tituloBloco = 'flex items-baseline gap-3 text-[1.35rem] leading-tight text-vinho md:col-span-2'

  return (
    <section id="encomenda" className="bg-creme px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <h2 className="titulo">Qual vai ser a próxima <em>comemoração?</em></h2>
          <p className="texto mt-6">
            {natal ? 'Encomendas de Natal até 21 de dezembro, em Aracaju. ' : 'Bolos e doces sob encomenda, em Aracaju. '}
            Fale direto pelo WhatsApp ou monte o pedido abaixo.
          </p>
          <a href={WHATSAPP} className="botao botao-cheio mt-8">Conversar pelo WhatsApp</a>
        </div>

        <form onSubmit={enviar} noValidate className="mt-14 grid gap-9 border-t border-vinho/25 pt-12">
          <div>
            <h3 className="text-[1.7rem] leading-tight text-vinho">Pedido de orçamento</h3>
            <p className="legenda mt-2">Nada é reservado, comprado ou confirmado aqui: disponibilidade e valor são combinados pelo WhatsApp. Todos os campos são opcionais.</p>
          </div>

          <fieldset className={bloco}>
            <legend className={tituloBloco}><span className="rotulo text-dourado">1</span>Sua comemoração</legend>
            <label className="campo"><span>Ocasião</span>
              <select {...campo('ocasiao')}><option value="">Escolha</option>{OCASIOES.map((o) => <option key={o}>{o}</option>)}</select>
            </label>
            <label className="campo"><span>Data da festa</span>
              <input type="date" lang="pt-BR" min={minimo} {...campo('data')} />
              {f.data && !problemas.data ? <span className="rotulo !text-[.82rem] text-chocolate/80">Dia {dataBr(f.data)}</span> : erro('data')}
            </label>
            <label className="campo"><span>Número de pessoas</span>
              <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={4} {...campo('pessoas')} />
              {erro('pessoas')}
            </label>
          </fieldset>

          <fieldset className={bloco}>
            <legend className={tituloBloco}><span className="rotulo text-dourado">2</span>Sua criação</legend>
            <label className="campo"><span>Produto</span>
              <select {...campo('produto')}><option value="">Escolha</option>{PRODUTOS.map((o) => <option key={o}>{o}</option>)}</select>
            </label>
            <label className="campo"><span>Sabor, tema ou preferências</span><input type="text" autoComplete="off" {...campo('sabor')} /></label>
            <label className="campo md:col-span-2"><span>Restrição alimentar</span>
              <input type="text" placeholder="Ex.: sem lactose, sem açúcar" {...campo('restricao')} />
            </label>
            <label className="campo md:col-span-2"><span>Observações</span><textarea rows={3} {...campo('obs')} /></label>
          </fieldset>

          <fieldset className={bloco}>
            <legend className={tituloBloco}><span className="rotulo text-dourado">3</span>Vamos conversar</legend>
            <label className="campo md:col-span-2"><span>Mensagem que vai para o WhatsApp</span>
              <textarea id="pedido-mensagem" readOnly rows={Math.max(3, mensagem.split('\n').length)} value={mensagem} className="!bg-rosa/30" />
            </label>
            <div className="flex flex-col items-center gap-3 md:col-span-2">
              <button type="submit" className="botao botao-cheio cursor-pointer">{WHATSAPP_NUMERO ? 'Abrir o pedido no WhatsApp' : 'Copiar pedido e abrir o WhatsApp'}</button>
              <button type="button" onClick={copiarSo} className="rotulo fio cursor-pointer py-3 text-vinho">Só copiar a mensagem</button>
              <p role="status" className="legenda min-h-[1.5em] text-center">{aviso}</p>
              <p className="legenda max-w-[34rem] text-center">O que você preenche fica só neste aparelho, até fechar a aba. A mensagem só chega à confeitaria se você enviar no WhatsApp.</p>
            </div>
          </fieldset>
        </form>
      </div>
    </section>
  )
}
