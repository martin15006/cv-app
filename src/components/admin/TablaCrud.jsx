import { useCallback, useEffect, useMemo, useState } from 'react'
import { listar, crear, actualizar, borrar } from '../../lib/crud.js'
import { ordenarPorRango, ordenarTrabajos, PROYECTOS_EN_PDF } from '../../lib/util.js'
import { CAMPOS_TRADUCIBLES } from '../../lib/idioma.js'
import { crearMemoria } from '../../lib/traductor.js'
import Formulario from './Formulario.jsx'
import Modal from './Modal.jsx'

// Cómo se ordena cada lista en el panel: igual que se ve en el CV.
const ORDEN = { proyectos: ordenarPorRango, experiencia: ordenarTrabajos }

export default function TablaCrud({ seccion }) {
  const [filas, setFilas] = useState([])
  const [editando, setEditando] = useState(null) // null | 'nuevo' | id
  const [error, setError] = useState(null)
  const [errorAlGuardar, setErrorAlGuardar] = useState(null)

  const { tabla } = seccion
  const recargar = useCallback(async () => {
    try {
      setError(null)
      const data = await listar(tabla)
      setFilas(ORDEN[tabla]?.(data) ?? data)
    } catch (e) {
      setError(e.message)
    }
  }, [tabla])

  useEffect(() => { recargar() }, [recargar])

  const abrir = (cual) => { setErrorAlGuardar(null); setEditando(cual) }

  async function guardar(fila) {
    try {
      setErrorAlGuardar(null)
      if (editando === 'nuevo') await crear(seccion.tabla, fila)
      else await actualizar(seccion.tabla, editando, fila)
      setEditando(null)
      await recargar()
    } catch (e) {
      // Se muestra dentro de la ventana de edición: detrás de ella no se vería.
      setErrorAlGuardar(`No se guardó: ${e.message}`)
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Borrar este elemento?')) return
    try {
      await borrar(seccion.tabla, id)
      await recargar()
    } catch (e) {
      setError(e.message)
    }
  }

  const resumen = (f) =>
    seccion.campos
      .filter((c) => !c.n.endsWith('_en'))
      .map((c) => (Array.isArray(f[c.n]) ? f[c.n].join(', ') : f[c.n]))
      .filter(Boolean)
      .slice(0, 2)
      .join(' — ')

  // El inglés que ya está revisado en esta sección: el traductor lo reutiliza.
  const memoria = useMemo(() => crearMemoria(filas, CAMPOS_TRADUCIBLES[tabla] ?? []), [filas, tabla])

  const filaEdit = editando && editando !== 'nuevo' ? filas.find((f) => f.id === editando) : null

  return (
    <section className="a-panel" data-seccion={seccion.tabla}>
      <div className="a-row a-head">
        <h3 style={{ margin: 0 }}>
          {seccion.titulo}
          {seccion.contar && filas.length > 0 && <span className="a-tag">{filas.length}</span>}
        </h3>
        <button className="a-btn small primary" data-accion="anadir" onClick={() => abrir('nuevo')}>+ Añadir</button>
      </div>
      {error && <p className="a-msg a-err">{error}</p>}
      {!error && filas.length === 0 && <p className="a-empty">Todavía no hay nada aquí.</p>}

      {filas.map((f, n) => (
        <div className="a-row" key={f.id} data-id={f.id}>
          <span>
            {resumen(f)}
            {seccion.tabla === 'proyectos' && n < PROYECTOS_EN_PDF && <span className="a-tag">en el PDF</span>}
          </span>
          <button className="a-btn small" data-accion="editar" onClick={() => abrir(f.id)}>Editar</button>
          <button className="a-btn small danger" data-accion="borrar" onClick={() => eliminar(f.id)}>Borrar</button>
        </div>
      ))}

      {editando && (
        <Modal
          titulo={editando === 'nuevo' ? `Añadir ${seccion.singular}` : `Editar ${seccion.singular}`}
          onCerrar={() => setEditando(null)}
        >
          <Formulario
            campos={seccion.campos}
            inicial={filaEdit || {}}
            memoria={memoria}
            error={errorAlGuardar}
            onGuardar={guardar}
            onCancelar={() => setEditando(null)}
          />
        </Modal>
      )}
    </section>
  )
}
