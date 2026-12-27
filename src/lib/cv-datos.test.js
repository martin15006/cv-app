import { describe, it, expect, vi } from 'vitest'
import {
  formatoMes, periodo, ordenarTrabajos, proyectosParaPdf, enlaceCorto, enlaceCompleto,
  agruparPorEntidad, partirLogro, nivelPct,
} from './util.js'
import { traducirCv } from './idioma.js'

describe('trabajos', () => {
  it('HU-01.2 · sin «hasta» dice Actualidad (Present en inglés)', () => {
    const t = { desde: '2026-10-01', hasta: null }
    expect(periodo(t, 'es')).toBe('oct 2026 – Actualidad')
    expect(periodo(t, 'en')).toBe('Oct 2026 – Present')
  })

  it('HU-01.2 · con «hasta» muestra los dos meses, sin correrse por la zona horaria', () => {
    expect(periodo({ desde: '2024-01-01', hasta: '2024-12-01' }, 'es')).toBe('ene 2024 – dic 2024')
    expect(formatoMes('', 'es')).toBe('')
  })

  it('HU-01.3 · el que sigue abierto va primero y luego el más reciente', () => {
    const lista = [
      { id: 1, desde: '2023-01-01', hasta: '2023-06-01' },
      { id: 2, desde: '2022-01-01', hasta: null },
      { id: 3, desde: '2025-01-01', hasta: '2025-06-01' },
    ]
    expect(ordenarTrabajos(lista).map((t) => t.id)).toEqual([2, 3, 1])
  })

  it('RN-02 · separa el nombre del sistema de su explicación', () => {
    expect(partirLogro('Listas de chequeo: salen a Excel.')).toEqual(['Listas de chequeo', 'salen a Excel.'])
    expect(partirLogro('Sin dos puntos')).toEqual(['', 'Sin dos puntos'])
    expect(partirLogro('Ver https://ejemplo.com')).toEqual(['', 'Ver https://ejemplo.com'])
  })
})

describe('PDF', () => {
  const proyecto = (id, rango) => ({ id, rango, orden: 0 })

  it('HU-02.3 · salen solo los 4 de mayor rango', () => {
    const lista = [proyecto(1, 'B'), proyecto(2, 'S'), proyecto(3, 'A'), proyecto(4, 'S'), proyecto(5, 'A')]
    expect(proyectosParaPdf(lista).map((p) => p.id)).toEqual([2, 4, 3, 5])
    expect(proyectosParaPdf(lista.slice(0, 4))).toHaveLength(4)
  })

  it('CB-04 · un proyecto sin rango queda de último', () => {
    const lista = [proyecto(1, ''), proyecto(2, 'B')]
    expect(proyectosParaPdf(lista).map((p) => p.id)).toEqual([2, 1])
  })

  it('HU-02.4 · el enlace se ve sin https:// ni .git y sigue abriendo', () => {
    expect(enlaceCorto('https://github.com/martin15006/proyexis.git')).toBe('github.com/martin15006/proyexis')
    expect(enlaceCorto('github.com/martin15006/flota-sena')).toBe('github.com/martin15006/flota-sena')
    expect(enlaceCompleto('github.com/martin15006/flota-sena')).toBe('https://github.com/martin15006/flota-sena')
    expect(enlaceCompleto('')).toBe('')
  })

  it('HU-02.5 · los cursos se agrupan por entidad, en el orden en que aparecen', () => {
    const grupos = agruparPorEntidad([
      { id: 1, entidad: 'SENA' },
      { id: 2, entidad: 'Cisco' },
      { id: 3, entidad: 'sena ' },
      { id: 4, entidad: '' },
    ])
    expect(grupos.map((g) => [g.entidad, g.cursos.map((c) => c.id)])).toEqual([
      ['SENA', [1, 3]],
      ['Cisco', [2]],
      ['', [4]],
    ])
  })
})

describe('idiomas', () => {
  const cv = {
    perfil: { titulo: 'Desarrollador', titulo_en: 'Developer', tagline: 'Hola', tagline_en: '  ', logros: ['Primer lugar'], logros_en: [] },
    experiencia: [{ cargo: 'Desarrollador', cargo_en: 'Developer', logros: ['uno'], logros_en: null }],
    habilidades: [{ categoria: 'Datos', categoria_en: 'Data', items: ['SQL'] }],
    proyectos: [], educacion: [], cursos: [], idiomas: [],
  }

  it('HU-06.1 · en inglés usa los textos en inglés', () => {
    const en = traducirCv(cv, 'en')
    expect(en.perfil.titulo).toBe('Developer')
    expect(en.experiencia[0].cargo).toBe('Developer')
    expect(en.habilidades[0].categoria).toBe('Data')
  })

  it('HU-06.3 · sin versión en inglés sale el español', () => {
    const en = traducirCv(cv, 'en')
    expect(en.perfil.tagline).toBe('Hola')
  })

  it('CB-05 · si falta el inglés de una lista sale la lista en español', () => {
    const en = traducirCv(cv, 'en')
    expect(en.perfil.logros).toEqual(['Primer lugar'])
    expect(en.experiencia[0].logros).toEqual(['uno'])
    expect(en.habilidades[0].items).toEqual(['SQL'])
  })

  it('HU-06.1 · en español no cambia nada', () => {
    expect(traducirCv(cv, 'es')).toBe(cv)
  })

  it('base · la barra de idioma no pone «iniciando» por encima de «básico-intermedio»', () => {
    expect(nivelPct('básico-iniciando')).toBeLessThan(nivelPct('básico-intermedio'))
    expect(nivelPct('nativo')).toBe(100)
    expect(nivelPct('Native')).toBe(100)
  })
})

vi.mock('./supabase.js', () => ({
  supabase: {
    from: (tabla) => ({
      select: () => {
        // La tabla nueva todavía no existe: Supabase devuelve error y data null.
        if (tabla === 'experiencia') return Promise.resolve({ data: null, error: { message: 'no existe' } })
        const res = Promise.resolve({ data: [], error: null })
        res.single = () => Promise.resolve({ data: { nombre: 'X' }, error: null })
        return res
      },
    }),
  },
}))

describe('carga', () => {
  it('CB-02 · sin la tabla nueva el CV carga igual', async () => {
    const { cargarCv } = await import('./cv.js')
    const cv = await cargarCv()
    expect(cv.experiencia).toEqual([])
    expect(cv.perfil.nombre).toBe('X')
  })
})
