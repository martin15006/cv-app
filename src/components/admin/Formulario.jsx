import { useEffect, useRef, useState } from 'react'
import { useTraduccion } from './useTraduccion.js'

const AVISOS = {
  preparando: 'Preparando el traductor…',
  listo: 'El inglés se llena solo mientras escribe en español.',
  no: 'Este navegador no traduce solo',
  error: 'El traductor no respondió. Puede escribir el inglés a mano.',
}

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

export default function Formulario({ campos, inicial = {}, memoria, error, onGuardar, onCancelar }) {
  const [valores, setValores] = useState(() => {
    const o = {}
    campos.forEach((c) => { o[c.n] = aTexto(inicial[c.n], c.tipo) })
    return o
  })
  const [guardando, setGuardando] = useState(false)
  // Copia al día de los valores: el traductor responde después y necesita leer lo último.
  const actual = useRef(valores)
  const set = (n, v) => {
    actual.current = { ...actual.current, [n]: v }
    setValores(actual.current)
  }

  const grupos = enPares(campos)
  const traducibles = grupos.filter((g) => g.length === 2).map((g) => g[0])
  const traduccion = useTraduccion({
    activo: traducibles.length > 0, memoria, leer: (n) => actual.current[n], escribir: set,
  })

  function guardar() {
    const fila = {}
    campos.forEach((c) => {
      let v = aValor(actual.current[c.n], c.tipo)
      if (c.upper && typeof v === 'string') v = v.toUpperCase()
      fila[c.n] = v
    })
    return onGuardar(fila)
  }

  function submit(e) {
    e.preventDefault()
    setGuardando(true)
    const listo = traduccion.hayPendientes() ? traduccion.terminar(traducibles).then(guardar) : guardar()
    Promise.resolve(listo).finally(() => setGuardando(false))
  }

  const campo = (c, alCambiar) => {
    const cambiar = (v) => { set(c.n, v); alCambiar?.() }
    return (
    <label key={c.n} className="a-field">
      {c.label}
      {c.tipo === 'lista' || c.tipo === 'area' ? (
        <AutoArea name={c.n} value={valores[c.n]} onChange={(e) => cambiar(e.target.value)} />
      ) : (
        <input
          name={c.n}
          className="a-input" type={c.tipo === 'numero' ? 'number' : c.tipo === 'mes' ? 'month' : 'text'}
          required={c.requerido}
          value={valores[c.n]}
          onChange={(e) => cambiar(c.upper ? e.target.value.toUpperCase() : e.target.value)}
        />
      )}
    </label>
    )
  }

  /** El español a la izquierda; a la derecha su inglés, con la nota y el botón del traductor. */
  const par = ([es, en]) => (
    <div className="a-par" key={es.n}>
      {campo(es, () => traduccion.cambioEspanol(es))}
      <div className="a-en">
        {campo(en, () => traduccion.cambioIngles(es))}
        {traduccion.estado !== 'no' && (
          <div className="a-en-pie">
            <span>{traduccion.automaticos[en.n] && 'Traducido solo: léalo antes de guardar'}</span>
            {valores[es.n].trim() && (
              <button type="button" className="a-mini" data-traducir={es.n} onClick={() => traduccion.deNuevo(es)}>
                {valores[en.n].trim() ? 'Traducir de nuevo' : 'Traducir'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <form onSubmit={submit} className="a-form">
      {traducibles.length > 0 && <p className="a-traductor" role="status">{AVISOS[traduccion.estado]}</p>}
      {grupos.map((g) => (g.length === 1 ? campo(g[0]) : par(g)))}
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
