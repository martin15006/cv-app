// @vitest-environment node
import { describe, it, expect } from 'vitest'
import CvPdf from './CvPdf.jsx'
import { FUENTE } from './fuentes.js'

// Recorre el árbol del PDF sin dibujarlo: junta los textos y los enlaces en orden.
function recorrer(nodo, salida = { textos: [], enlaces: [], tipos: new Set() }) {
  if (nodo === null || nodo === undefined || typeof nodo === 'boolean') return salida
  if (typeof nodo === 'string' || typeof nodo === 'number') { salida.textos.push(String(nodo)); return salida }
  if (Array.isArray(nodo)) { nodo.forEach((n) => recorrer(n, salida)); return salida }
  if (typeof nodo.type === 'function') return recorrer(nodo.type(nodo.props), salida)
  salida.tipos.add(nodo.type)
  if (nodo.type === 'LINK') salida.enlaces.push({ src: nodo.props.src, texto: recorrer(nodo.props.children).textos.join('') })
  return recorrer(nodo.props?.children, salida)
}

const proyecto = (id, rango) => ({ id, rango, titulo: `Proyecto ${id}`, enlace: `https://github.com/x/p${id}.git`, bullets: ['uno', 'dos'], stack: [] })

const cv = {
  perfil: { nombre: 'Ana Ruiz', titulo: 'Desarrolladora', perfil_texto: 'Texto.', logros: ['Primer lugar'] },
  experiencia: [{ id: 1, cargo: 'Desarrolladora', empresa: 'Empresa', desde: '2026-10-01', hasta: null, logros: ['Sistema: hace algo.'] }],
  habilidades: [{ id: 1, categoria: 'Datos', items: ['SQL'] }],
  proyectos: [proyecto(1, 'B'), proyecto(2, 'S'), proyecto(3, 'S'), proyecto(4, 'A'), proyecto(5, 'A')],
  educacion: [{ id: 1, titulo: 'Tecnólogo', institucion: 'SENA' }],
  idiomas: [{ id: 1, idioma: 'Español', nivel: 'nativo' }],
  cursos: [{ id: 1, entidad: 'Cisco', nombre: 'Redes' }, { id: 2, entidad: 'Cisco', nombre: 'Terminales' }],
}

const orden = (textos, buscados) => buscados.map((b) => textos.indexOf(b))

describe('PDF', () => {
  it('HU-02.1 · las secciones salen en el orden pactado', () => {
    const { textos } = recorrer(CvPdf({ cv }))
    const lugares = orden(textos, ['Perfil profesional', 'Dónde he trabajado', 'Logros', 'Proyectos', 'Stack técnico', 'Educación', 'Idiomas', 'Cursos y certificaciones'])
    expect(lugares.every((l) => l >= 0)).toBe(true)
    expect(lugares).toEqual([...lugares].sort((a, b) => a - b))
  })

  it('HU-02.3 · solo los 4 proyectos de mayor rango', () => {
    const { textos } = recorrer(CvPdf({ cv }))
    expect(textos.filter((x) => x.startsWith('Proyecto '))).toEqual(['Proyecto 2', 'Proyecto 3', 'Proyecto 4', 'Proyecto 5'])
  })

  it('HU-02.4 · los enlaces se ven cortos y abren completos', () => {
    const { enlaces } = recorrer(CvPdf({ cv }))
    expect(enlaces[0]).toEqual({ src: 'https://github.com/x/p2', texto: 'github.com/x/p2' })
  })

  it('HU-02.5 · los cursos salen agrupados por entidad', () => {
    const { textos } = recorrer(CvPdf({ cv }))
    expect(textos.filter((x) => x === 'Cisco')).toHaveLength(1)
    expect(textos).toContain('Redes\nTerminales')
  })

  it('HU-02.6 · sin foto y con tipografía propia', () => {
    const { tipos } = recorrer(CvPdf({ cv }))
    expect(tipos.has('IMAGE')).toBe(false)
    expect(FUENTE).not.toMatch(/helvetica/i)
  })

  it('HU-03.1 · el logro tiene su propia sección', () => {
    const { textos } = recorrer(CvPdf({ cv }))
    expect(textos.indexOf('Primer lugar')).toBeGreaterThan(textos.indexOf('Logros'))
  })

  it('CB-01 · sin trabajos no sale el título', () => {
    const { textos } = recorrer(CvPdf({ cv: { ...cv, experiencia: [] } }))
    expect(textos).not.toContain('Dónde he trabajado')
  })

  it('CB-03 · el título viaja solo con la primera línea; el resto puede pasar de página', () => {
    const largo = { ...cv.experiencia[0], logros: ['primera', 'segunda', 'tercera'] }
    const pegados = []
    const buscar = (n) => {
      if (!n || typeof n !== 'object') return
      if (Array.isArray(n)) return n.forEach(buscar)
      if (typeof n.type === 'function') return buscar(n.type(n.props))
      if (n.props?.wrap === false) pegados.push(recorrer(n.props.children).textos)
      buscar(n.props?.children)
    }
    buscar(CvPdf({ cv: { ...cv, experiencia: [largo] } }))
    const conTitulo = pegados.find((t) => t.includes('Dónde he trabajado'))
    expect(conTitulo).toContain('primera')
    expect(conTitulo).not.toContain('segunda')
  })

  it('CB-02 · sin las partes nuevas el PDF se arma igual, sin sus secciones', () => {
    const { experiencia: _sinTabla, ...viejo } = cv
    const { textos } = recorrer(CvPdf({ cv: { ...viejo, perfil: { nombre: 'Ana Ruiz', perfil_texto: 'Texto.' } } }))
    expect(textos).toContain('Perfil profesional')
    expect(textos).not.toContain('Dónde he trabajado')
    expect(textos).not.toContain('Logros')
  })

  it('HU-06.2 · en inglés cambian los títulos y «Actualidad» es «Present»', () => {
    const { textos } = recorrer(CvPdf({ cv, idioma: 'en' }))
    expect(textos).toContain('Work experience')
    expect(textos).toContain('Oct 2026 – Present')
    expect(textos).not.toContain('Dónde he trabajado')
  })
})
