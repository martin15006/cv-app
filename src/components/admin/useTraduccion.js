import { useCallback, useEffect, useRef, useState } from 'react'
import { traducir } from '../../lib/traductor.js'
import { prepararMotor } from '../../lib/motorChrome.js'

export const PAUSA = 700 // ms sin escribir antes de traducir
const ESPERA_AL_GUARDAR = 8000

/**
 * Llena los campos en inglés de un formulario a medida que se escribe en español.
 * `leer(campo)` y `escribir(campo, texto)` dan acceso a los valores del formulario.
 */
export function useTraduccion({ activo, memoria, leer, escribir }) {
  const [estado, setEstado] = useState(activo ? 'preparando' : 'no-aplica') // preparando | listo | no | error
  const [automaticos, setAutomaticos] = useState({}) // campos en inglés que llenó el traductor y nadie ha tocado
  const motor = useRef(null)
  const aMano = useRef(new Set()) // campos en inglés corregidos a mano: no se pisan
  const relojes = useRef({})
  const turnos = useRef({}) // solo vale la respuesta de la última petición de cada campo
  const enCurso = useRef({})

  const asegurarMotor = useCallback(async () => {
    if (motor.current) return motor.current
    try {
      motor.current = await prepararMotor()
      setEstado(motor.current ? 'listo' : 'no')
      return motor.current
    } catch {
      setEstado('error')
      return null
    }
  }, [])

  useEffect(() => {
    if (activo) asegurarMotor()
    const pendientes = relojes.current
    return () => Object.values(pendientes).forEach(clearTimeout)
  }, [activo, asegurarMotor])

  const cancelar = (campo) => {
    clearTimeout(relojes.current[campo])
    delete relojes.current[campo]
    turnos.current[campo] = (turnos.current[campo] ?? 0) + 1
    return turnos.current[campo]
  }

  const llenar = (campo, texto) => {
    escribir(`${campo}_en`, texto)
    setAutomaticos((a) => ({ ...a, [`${campo}_en`]: texto !== '' }))
  }

  function traducirCampo(campo, opciones) {
    const turno = cancelar(campo.n)
    const tarea = (async () => {
      const m = await asegurarMotor()
      if (!m) return
      try {
        const ingles = await traducir(leer(campo.n), m, { tecnologias: campo.tecnologias, memoria, ...opciones })
        if (turnos.current[campo.n] === turno) llenar(campo.n, ingles)
        setEstado('listo')
      } catch {
        setEstado('error') // el inglés queda como estaba
      }
    })()
    enCurso.current[campo.n] = tarea
    return tarea.finally(() => { if (enCurso.current[campo.n] === tarea) delete enCurso.current[campo.n] })
  }

  /** Se escribió en español. */
  function cambioEspanol(campo) {
    if (estado === 'no' || aMano.current.has(campo.n)) return
    cancelar(campo.n)
    if (!leer(campo.n).trim()) { llenar(campo.n, ''); return }
    relojes.current[campo.n] = setTimeout(() => traducirCampo(campo), PAUSA)
  }

  /** Se corrigió el inglés a mano: desde aquí manda la persona. */
  function cambioIngles(campo) {
    cancelar(campo.n)
    aMano.current.add(campo.n)
    setAutomaticos((a) => ({ ...a, [`${campo.n}_en`]: false }))
  }

  /** Botón «Traducir de nuevo»: traduce desde cero, sin reutilizar el inglés guardado. */
  function deNuevo(campo) {
    aMano.current.delete(campo.n)
    return traducirCampo(campo, { memoria: undefined })
  }

  const hayPendientes = () => !!motor.current && Object.keys({ ...relojes.current, ...enCurso.current }).length > 0

  /** Antes de guardar: termina lo que falta por traducir, sin quedarse esperando para siempre. */
  function terminar(campos) {
    const faltan = campos.filter((c) => relojes.current[c.n]).map((c) => traducirCampo(c))
    return Promise.race([
      Promise.all([...faltan, ...Object.values(enCurso.current)]),
      new Promise((r) => setTimeout(r, ESPERA_AL_GUARDAR)),
    ])
  }

  return { estado, automaticos, cambioEspanol, cambioIngles, deNuevo, hayPendientes, terminar }
}
