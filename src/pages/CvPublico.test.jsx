// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import CvPublico from './CvPublico.jsx'
import i18n from '../lib/i18n.js'
import { cargarCv } from '../lib/cv.js'

vi.mock('../lib/cv.js', () => ({ cargarCv: vi.fn() }))

const base = {
  perfil: { nombre: 'Ana María Ruiz Peña', titulo: 'Desarrolladora', titulo_en: 'Developer', perfil_texto: 'Hola. Texto.', disponible: true, logros: ['Primer lugar nacional'] },
  experiencia: [{ id: 1, cargo: 'Desarrolladora', empresa: 'Empresa', desde: '2026-10-01', hasta: null, logros: ['Sistema: hace algo.'] }],
  habilidades: [], proyectos: [], educacion: [], cursos: [], idiomas: [],
}

const titulos = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)

beforeEach(async () => {
  // Con «menos movimiento» la página no arranca canvas ni animaciones.
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
  window.scrollTo = () => {}
  await i18n.changeLanguage('es')
})
afterEach(cleanup)

async function abrir(cv = base) {
  cargarCv.mockResolvedValue(cv)
  render(<CvPublico />)
  await screen.findByText('Perfil profesional')
}

describe('web pública', () => {
  it('HU-01.3 · la sección de trabajo va justo después del perfil', async () => {
    await abrir()
    expect(titulos().slice(0, 3)).toEqual(['Perfil profesional', 'Dónde he trabajado', 'Logros'])
    expect(screen.getByText('oct 2026 – Actualidad')).toBeTruthy()
  })

  it('CB-01 · sin trabajos ni logros no salen sus títulos', async () => {
    await abrir({ ...base, experiencia: [], perfil: { ...base.perfil, logros: undefined } })
    expect(titulos()).not.toContain('Dónde he trabajado')
    expect(titulos()).not.toContain('Logros')
  })

  it('HU-04.1 · no quedan textos viejos', async () => {
    await abrir()
    for (const viejo of [/empleos remunerados/i, /Aprendiz SENA/i, /140 tests/i]) {
      expect(document.body.textContent).not.toMatch(viejo)
    }
  })

  it('HU-04.2 · sin recuadro «Rango» y con el aviso «Abierto a oportunidades»', async () => {
    await abrir()
    expect(screen.queryByText('Rango')).toBeNull()
    expect(screen.getByText('Abierto a oportunidades')).toBeTruthy()
  })

  it('HU-02.3 · la web muestra todos los proyectos, no solo los 4 del PDF', async () => {
    const proyectos = [1, 2, 3, 4, 5, 6].map((id) => ({ id, titulo: `Proyecto ${id}`, rango: 'A' }))
    await abrir({ ...base, proyectos })
    expect(screen.getAllByRole('heading', { level: 3, name: /^Proyecto / })).toHaveLength(6)
  })

  it('HU-03.1 · el logro sale en su propia sección, fuera del perfil', async () => {
    await abrir()
    const logro = screen.getByText('Primer lugar nacional')
    expect(logro.closest('section').querySelector('h2').textContent).toBe('Logros')
  })

  it('RN-03 · una sección sin datos no muestra ni su título', async () => {
    await abrir({ ...base, experiencia: [], perfil: { ...base.perfil, logros: [] } })
    expect(titulos()).toEqual(['Perfil profesional'])
  })

  it('cursos · junto al título sale cuántos hay', async () => {
    const cursos = [1, 2, 3].map((id) => ({ id, nombre: `Curso ${id}` }))
    await abrir({ ...base, cursos })
    expect(screen.getByRole('heading', { name: 'Cursos y certificaciones 3' })).toBeTruthy()
  })

  it('HU-06.1 · empieza en español y con «EN» pasan a inglés títulos, botones y contenidos', async () => {
    await abrir()
    expect(document.documentElement.lang).toBe('es')
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(await screen.findByText('Professional profile')).toBeTruthy()
    expect(screen.getByText(/Download PDF/)).toBeTruthy()
    expect(screen.getByText('Oct 2026 – Present')).toBeTruthy()
    expect(screen.getAllByText('Developer').length).toBeGreaterThan(0)
  })
})
