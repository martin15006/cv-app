import { useEffect, useMemo, useState } from 'react'
import { obtenerPerfil, guardarPerfil } from '../../lib/crud.js'
import { CAMPOS_PERFIL } from '../../lib/secciones.js'
import { CAMPOS_TRADUCIBLES } from '../../lib/idioma.js'
import { crearMemoria } from '../../lib/traductor.js'
import Formulario from './Formulario.jsx'
import Modal from './Modal.jsx'

const vacio = (v) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0)

function valorMostrar(v) {
  if (vacio(v)) return '—'
  const s = Array.isArray(v) ? v.join(' · ') : String(v)
  return s.length > 95 ? s.slice(0, 95) + '…' : s
}

export default function PerfilEditor() {
  const [perfil, setPerfil] = useState(null)
  const [msg, setMsg] = useState(null)
  const [errorAlGuardar, setErrorAlGuardar] = useState(null)
  const [abierto, setAbierto] = useState(false)

  const memoria = useMemo(() => crearMemoria([perfil], CAMPOS_TRADUCIBLES.perfil), [perfil])

  useEffect(() => {
    obtenerPerfil().then(setPerfil).catch((e) => setMsg(e.message))
  }, [])

  async function guardar(fila) {
    try {
      setErrorAlGuardar(null)
      await guardarPerfil(fila)
      setPerfil((p) => ({ ...p, ...fila }))
      setMsg('Perfil guardado ✅')
      setAbierto(false)
    } catch (e) {
      setErrorAlGuardar(`No se guardó: ${e.message}`)
    }
  }

  return (
    <section className="a-panel" data-seccion="perfil">
      <div className="a-row a-head">
        <h3 style={{ margin: 0 }}>Perfil</h3>
        <button
          className="a-btn small primary" data-accion="editar" disabled={!perfil}
          onClick={() => { setErrorAlGuardar(null); setAbierto(true) }}
        >
          Editar
        </button>
      </div>
      {msg && <p className="a-msg">{msg}</p>}

      {/* La versión en inglés no ocupa otra fila: se marca con «EN» junto a su campo. */}
      {perfil &&
        CAMPOS_PERFIL.filter((c) => !c.n.endsWith('_en')).map((c) => (
          <div className="a-row" key={c.n}>
            <span>
              <strong>{c.label}:</strong> {valorMostrar(perfil[c.n])}
              {!vacio(perfil[`${c.n}_en`]) && <span className="a-tag">EN ✓</span>}
            </span>
          </div>
        ))}

      {abierto && perfil && (
        <Modal titulo="Editar perfil" onCerrar={() => setAbierto(false)}>
          <Formulario
            campos={CAMPOS_PERFIL} inicial={perfil} memoria={memoria} error={errorAlGuardar}
            onGuardar={guardar} onCancelar={() => setAbierto(false)}
          />
        </Modal>
      )}
    </section>
  )
}
