// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import TablaCrud from './TablaCrud.jsx'
import { listar, actualizar } from '../../lib/crud.js'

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
