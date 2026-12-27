// Cambia los CONTENIDOS del CV a inglés. Los textos fijos (títulos y botones) están en i18n.js.
// Cada campo traducible tiene su gemelo terminado en `_en`; si está vacío, se queda el español.

export const CAMPOS_TRADUCIBLES = {
  perfil: ['titulo', 'tagline', 'perfil_texto', 'logros'],
  experiencia: ['cargo', 'logros'],
  habilidades: ['categoria', 'items'],
  proyectos: ['titulo', 'subtitulo', 'stack', 'bullets'],
  educacion: ['titulo', 'detalle'],
  cursos: ['nombre', 'detalle'],
  idiomas: ['idioma', 'nivel'],
}

const tieneTexto = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim() !== '')

function traducirFila(fila, campos) {
  if (!fila) return fila
  const copia = { ...fila }
  for (const campo of campos) if (tieneTexto(fila[`${campo}_en`])) copia[campo] = fila[`${campo}_en`]
  return copia
}

export function traducirCv(cv, idioma) {
  if (!cv || idioma !== 'en') return cv
  const salida = { ...cv }
  for (const [seccion, campos] of Object.entries(CAMPOS_TRADUCIBLES)) {
    const valor = cv[seccion]
    salida[seccion] = Array.isArray(valor) ? valor.map((f) => traducirFila(f, campos)) : traducirFila(valor, campos)
  }
  return salida
}
