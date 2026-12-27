// Funciones puras (sin dependencias de Supabase) — fáciles de probar.

/** Ordena una lista por su campo `orden` ascendente. Tolera null. */
export function ordenar(lista) {
  if (!lista) return []
  return [...lista].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
}

// Peso de cada rango para ordenar: S es el más alto.
const RANGO_PESO = { S: 0, A: 1, B: 2, C: 3, D: 4, E: 5, F: 6 }

/** Peso numérico de un rango (S<A<B...). Sin rango o desconocido va al final. */
export function pesoRango(rango) {
  const w = RANGO_PESO[(rango ?? '').toString().trim().toUpperCase()]
  return w === undefined ? 99 : w
}

const MESES = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

/** 'AAAA-MM-DD' -> 'oct 2026'. Se parte el texto a mano: con `new Date` la zona horaria puede correr el mes. */
export function formatoMes(fecha, idioma = 'es') {
  const [anio, mes] = (fecha ?? '').split('-').map(Number)
  if (!anio || !mes) return ''
  return `${MESES[idioma === 'en' ? 'en' : 'es'][mes - 1]} ${anio}`
}

/** 'oct 2026 – Actualidad'. Sin fecha «hasta» significa que sigue ahí. */
export function periodo(trabajo, idioma = 'es') {
  const hoy = idioma === 'en' ? 'Present' : 'Actualidad'
  return `${formatoMes(trabajo.desde, idioma)} – ${trabajo.hasta ? formatoMes(trabajo.hasta, idioma) : hoy}`
}

/** Más reciente primero: los trabajos abiertos antes que los cerrados. */
export function ordenarTrabajos(lista) {
  if (!lista) return []
  return [...lista].sort(
    (a, b) => Number(!!a.hasta) - Number(!!b.hasta) || String(b.desde).localeCompare(String(a.desde)),
  )
}

/** 'Nombre: explicación' -> ['Nombre', 'explicación'], para resaltar el nombre. */
export function partirLogro(texto = '') {
  const i = texto.indexOf(': ')
  if (i < 0 || i > 60) return ['', texto]
  return [texto.slice(0, i), texto.slice(i + 2)]
}

export const PROYECTOS_EN_PDF = 4

/** El PDF es corto: lleva solo los proyectos de mayor rango. La web los muestra todos. */
export function proyectosParaPdf(lista) {
  return ordenarPorRango(lista).slice(0, PROYECTOS_EN_PDF)
}

/** Lo que se lee: sin https://, sin .git y sin barra final. */
export function enlaceCorto(valor) {
  return (valor ?? '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '').replace(/\.git$/i, '')
}

/** A dónde lleva el clic. */
export function enlaceCompleto(valor) {
  const corto = enlaceCorto(valor)
  return corto ? `https://${corto}` : ''
}

/** [{ entidad, cursos }] respetando el orden de aparición, sin distinguir mayúsculas. */
export function agruparPorEntidad(cursos) {
  const grupos = new Map()
  for (const c of cursos || []) {
    const entidad = (c.entidad ?? '').trim()
    const clave = entidad.toLowerCase()
    if (!grupos.has(clave)) grupos.set(clave, { entidad, cursos: [] })
    grupos.get(clave).cursos.push(c)
  }
  return [...grupos.values()]
}

/** Largo de la barra de nivel de un idioma, en español o en inglés. */
export function nivelPct(nivel) {
  const n = (nivel ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (n.includes('nativo') || n.includes('native')) return 100
  if (n.includes('avanzado') || n.includes('advanced')) return 85
  if (n.includes('inici') || n.includes('begin')) return 20
  if (n.includes('basico-intermedio') || n.includes('basic-intermediate')) return 55
  if (n.includes('intermedi')) return 65
  if (n.includes('basic')) return 40
  return 60
}

/** Ordena proyectos por rango (S, A, B, ...); desempata por `orden` y luego `id`. */
export function ordenarPorRango(lista) {
  if (!lista) return []
  return [...lista].sort(
    (a, b) =>
      pesoRango(a.rango) - pesoRango(b.rango) ||
      (a.orden ?? 0) - (b.orden ?? 0) ||
      (a.id ?? 0) - (b.id ?? 0),
  )
}
