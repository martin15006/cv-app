import { useEffect, useRef, useState } from 'react'

function aTexto(valor, tipo) {
  if (tipo === 'lista') return (valor || []).join('\n')
  if (tipo === 'mes') return (valor || '').slice(0, 7)
  return valor ?? ''
}

function aValor(texto, tipo) {
  if (tipo === 'lista')
    return texto.split('\n').map((s) => s.trim()).filter(Boolean)
  if (tipo === 'numero') return texto === '' ? 0 : Number(texto)
  // Una fecha vacía se guarda como null: la base no acepta texto vacío.
  if (tipo === 'mes') return texto ? `${texto}-01` : null
  return texto
}

// Textarea que crece solo para mostrar todo el contenido (sin scroll interno).
function AutoArea({ name, value, onChange }) {
  const ref = useRef(null)
  const ajustar = () => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.max(el.scrollHeight, 70) + 'px'
  }
  useEffect(() => { ajustar() }, [value])
  return (
    <textarea
      ref={ref}
      name={name}
      className="a-area"
      value={value}
      onChange={onChange}
      onInput={ajustar}
      style={{ overflow: 'hidden', resize: 'none' }}
    />
  )
}

/** Junta cada campo con su versión en inglés (`x` + `x_en`) para ponerlos lado a lado. */
function enPares(campos) {
  const grupos = []
  for (let i = 0; i < campos.length; i++) {
    const siguiente = campos[i + 1]
    if (siguiente?.n === `${campos[i].n}_en`) { grupos.push([campos[i], siguiente]); i++ }
    else grupos.push([campos[i]])
  }
  return grupos
}

export default function Formulario({ campos, inicial = {}, error, onGuardar, onCancelar }) {
  const [valores, setValores] = useState(() => {
    const o = {}
    campos.forEach((c) => { o[c.n] = aTexto(inicial[c.n], c.tipo) })
    return o
  })
  const [guardando, setGuardando] = useState(false)

  function submit(e) {
    e.preventDefault()
    const fila = {}
    campos.forEach((c) => {
      let v = aValor(valores[c.n], c.tipo)
      if (c.upper && typeof v === 'string') v = v.toUpperCase()
      fila[c.n] = v
    })
    setGuardando(true)
    Promise.resolve(onGuardar(fila)).finally(() => setGuardando(false))
  }

  const set = (n, v) => setValores((prev) => ({ ...prev, [n]: v }))

  const campo = (c) => (
    <label key={c.n} className="a-field">
      {c.label}
      {c.tipo === 'lista' || c.tipo === 'area' ? (
        <AutoArea name={c.n} value={valores[c.n]} onChange={(e) => set(c.n, e.target.value)} />
      ) : (
        <input
          name={c.n}
          className="a-input" type={c.tipo === 'numero' ? 'number' : c.tipo === 'mes' ? 'month' : 'text'}
          required={c.requerido}
          value={valores[c.n]}
          onChange={(e) => set(c.n, c.upper ? e.target.value.toUpperCase() : e.target.value)}
        />
      )}
    </label>
  )

  return (
    <form onSubmit={submit} className="a-form">
      {enPares(campos).map((grupo) =>
        grupo.length === 1 ? campo(grupo[0]) : <div className="a-par" key={grupo[0].n}>{grupo.map(campo)}</div>,
      )}
      {error && <p className="a-msg a-err" role="alert">{error}</p>}
      <div className="a-btnrow">
        <button type="submit" className="a-btn primary" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        {onCancelar && <button type="button" className="a-btn" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  )
}
