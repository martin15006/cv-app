// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import TablaCrud from './TablaCrud.jsx'
import { listar, crear, actualizar, borrar } from '../../lib/crud.js'
import { SECCIONES, CAMPOS_PERFIL } from '../../lib/secciones.js'
import { CAMPOS_TRADUCIBLES } from '../../lib/idioma.js'

vi.mock('../../lib/crud.js', () => ({ listar: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), borrar: vi.fn() }))
afterEach(cleanup)

const seccion = {
  tabla: 'proyectos', titulo: 'Proyectos', singular: 'proyecto',
  campos: [
    { n: 'titulo', label: 'Título', tipo: 'texto' },
    { n: 'titulo_en', label: 'Título (inglés)', tipo: 'texto' },
  ],
}

describe('TablaCrud', () => {
  it('OB-18 · si no se puede guardar, el error se ve dentro de la ventana de edición', async () => {
    listar.mockResolvedValue([{ id: 1, titulo: 'Uno' }])
    actualizar.mockRejectedValue(new Error('sin permiso'))
    render(<TablaCrud seccion={seccion} />)
    fireEvent.click(await screen.findByText('Editar'))
    fireEvent.click(screen.getByText('Guardar'))
    const aviso = await screen.findByRole('alert')
    expect(aviso.textContent).toBe('No se guardó: sin permiso')
    expect(document.querySelector('.a-modal').contains(aviso)).toBe(true)
  })

  it('HU-01.1 · añade, edita y borra un trabajo con sus datos', async () => {
    const trabajos = SECCIONES.find((x) => x.tabla === 'experiencia')
    listar.mockResolvedValue([{ id: 7, cargo: 'Cargo', empresa: 'Empresa', desde: '2026-10-01', hasta: null, logros: [] }])
    crear.mockResolvedValue()
    actualizar.mockResolvedValue()
    borrar.mockResolvedValue()
    window.confirm = () => true
    render(<TablaCrud seccion={trabajos} />)
    await screen.findByText(/Cargo — Empresa/)

    fireEvent.click(screen.getByText('+ Añadir'))
    const nombres = [...document.querySelectorAll('.a-modal [name]')].map((c) => c.name)
    expect(nombres).toEqual(expect.arrayContaining(['cargo', 'empresa', 'ciudad', 'desde', 'hasta', 'logros']))
    const escribir = (n, v) => fireEvent.change(document.querySelector(`.a-modal [name="${n}"]`), { target: { value: v } })
    escribir('cargo', 'Nuevo')
    escribir('empresa', 'Otra')
    escribir('desde', '2025-03')
    escribir('logros', 'uno\ndos')
    fireEvent.click(screen.getByText('Guardar'))
    await waitFor(() => expect(crear).toHaveBeenCalled())
    expect(crear.mock.calls[0]).toEqual(['experiencia', expect.objectContaining({ cargo: 'Nuevo', empresa: 'Otra', desde: '2025-03-01', hasta: null, logros: ['uno', 'dos'] })])

    await waitFor(() => expect(document.querySelector('.a-modal')).toBeNull())
    fireEvent.click(screen.getByText('Editar'))
    escribir('ciudad', 'Ibagué')
    fireEvent.click(screen.getByText('Guardar'))
    await waitFor(() => expect(actualizar).toHaveBeenCalledWith('experiencia', 7, expect.objectContaining({ ciudad: 'Ibagué' })))

    await waitFor(() => expect(document.querySelector('.a-modal')).toBeNull())
    fireEvent.click(screen.getByText('Borrar'))
    await waitFor(() => expect(borrar).toHaveBeenCalledWith('experiencia', 7))
  })

  it('HU-06.4 · todo campo traducible del panel tiene su campo en inglés justo después', () => {
    const revisar = (campos, traducibles) => {
      const nombres = campos.map((c) => c.n)
      for (const campo of traducibles) expect(nombres[nombres.indexOf(campo) + 1]).toBe(`${campo}_en`)
    }
    revisar(CAMPOS_PERFIL, CAMPOS_TRADUCIBLES.perfil)
    for (const seccion of SECCIONES) revisar(seccion.campos, CAMPOS_TRADUCIBLES[seccion.tabla])
  })

  it('cursos · el panel muestra cuántos cursos hay', async () => {
    listar.mockResolvedValue([1, 2, 3].map((id) => ({ id, nombre: `Curso ${id}` })))
    render(<TablaCrud seccion={SECCIONES.find((x) => x.tabla === 'cursos')} />)
    await screen.findByText('Curso 1')
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Cursos3')
  })

  it('HU-06.4 · cada campo tiene al lado su versión en inglés', async () => {
    listar.mockResolvedValue([{ id: 1, titulo: 'Uno' }])
    render(<TablaCrud seccion={seccion} />)
    fireEvent.click(await screen.findByText('Editar'))
    const par = document.querySelector('.a-par')
    expect([...par.querySelectorAll('input')].map((i) => i.name)).toEqual(['titulo', 'titulo_en'])
  })

  it('OB-18 · marca cuáles proyectos salen en el PDF', async () => {
    listar.mockResolvedValue([1, 2, 3, 4, 5].map((id) => ({ id, titulo: `P${id}`, rango: 'A', orden: id })))
    render(<TablaCrud seccion={seccion} />)
    await screen.findByText('P1')
    expect(screen.getAllByText('en el PDF')).toHaveLength(4)
  })
})
