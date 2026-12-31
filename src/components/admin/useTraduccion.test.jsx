// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import Formulario from './Formulario.jsx'
import { PAUSA } from './useTraduccion.js'
import { prepararMotor } from '../../lib/motorChrome.js'

vi.mock('../../lib/motorChrome.js', () => ({ prepararMotor: vi.fn() }))

const campos = [
  { n: 'nombre', label: 'Nombre', tipo: 'texto' },
  { n: 'nombre_en', label: 'Nombre (inglés)', tipo: 'texto' },
]
const motor = vi.fn()
const es = () => screen.getByLabelText('Nombre')
const en = () => screen.getByLabelText('Nombre (inglés)')
const escribir = (campo, value) => fireEvent.change(campo, { target: { value } })
const pasar = (ms) => act(() => vi.advanceTimersByTimeAsync(ms))

async function abrir(props = {}) {
  const onGuardar = vi.fn()
  render(<Formulario campos={campos} onGuardar={onGuardar} {...props} />)
  await pasar(0)
  return onGuardar
}

beforeEach(() => {
  vi.useFakeTimers()
  motor.mockReset().mockImplementation(async (t) => `en ${t}`)
  prepararMotor.mockReset().mockResolvedValue(motor)
})
afterEach(() => { cleanup(); vi.useRealTimers() })

describe('traducción mientras se escribe', () => {
  it('HU-01.1 · al parar de escribir se llena el inglés, una sola vez', async () => {
    await abrir()
    escribir(es(), 'ho'); await pasar(PAUSA - 1)
    escribir(es(), 'hola'); await pasar(PAUSA - 1)
    expect(en().value).toBe('')
    await pasar(1)
    expect(en().value).toBe('en hola')
    expect(motor).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Traducido solo: léalo antes de guardar')).toBeTruthy()
  })

  it('HU-01.1 · una respuesta vieja que llega tarde no pisa la nueva', async () => {
    await abrir()
    let soltar
    motor.mockImplementationOnce(() => new Promise((r) => { soltar = () => r('en vieja') }))
    escribir(es(), 'vieja'); await pasar(PAUSA)
    escribir(es(), 'nueva'); await pasar(PAUSA)
    await act(async () => soltar())
    expect(en().value).toBe('en nueva')
  })

  it('HU-01.2 · lo que se corrige a mano no se pisa', async () => {
    await abrir()
    escribir(es(), 'hola'); await pasar(PAUSA)
    escribir(en(), 'hi')
    escribir(es(), 'hola a todos'); await pasar(PAUSA * 2)
    expect(en().value).toBe('hi')
    expect(screen.queryByText(/Traducido solo/)).toBeNull()
  })

  it('HU-01.4 · un registro con inglés guardado se traduce de nuevo al cambiar su español, no al abrirlo', async () => {
    const onGuardar = await abrir({ inicial: { nombre: 'viejo', nombre_en: 'old' } })
    await pasar(PAUSA * 2)
    expect(en().value).toBe('old')
    escribir(es(), 'nuevo'); await pasar(PAUSA)
    expect(en().value).toBe('en nuevo')
    expect(onGuardar).not.toHaveBeenCalled() // RN-02
  })

  it('HU-01.5 · «Traducir de nuevo» reemplaza el inglés, aunque estuviera corregido a mano', async () => {
    await abrir({ inicial: { nombre: 'hola', nombre_en: 'hi' }, memoria: new Map([['hola', 'hi']]) })
    escribir(en(), 'hey')
    fireEvent.click(screen.getByText('Traducir de nuevo')); await pasar(0)
    expect(en().value).toBe('en hola')
  })

  it('HU-01.5 · un registro sin inglés ofrece «Traducir»', async () => {
    await abrir({ inicial: { nombre: 'hola' } })
    fireEvent.click(screen.getByText('Traducir')); await pasar(0)
    expect(en().value).toBe('en hola')
  })
})

describe('sin traductor', () => {
  it('HU-02.1 · avisa y el formulario funciona como antes', async () => {
    prepararMotor.mockResolvedValue(null)
    const onGuardar = await abrir({ inicial: { nombre: 'hola', nombre_en: 'hi' } })
    expect(screen.getByRole('status').textContent).toBe('Este navegador no traduce solo')
    expect(screen.queryByText('Traducir de nuevo')).toBeNull()
    escribir(es(), ''); await pasar(PAUSA)
    expect(en().value).toBe('hi') // sin traductor no se borra lo que hay
    escribir(es(), 'otro')
    fireEvent.click(screen.getByText('Guardar'))
    expect(onGuardar).toHaveBeenCalledWith({ nombre: 'otro', nombre_en: 'hi' })
  })

  it('HU-02.2 · mientras se descarga el idioma avisa y deja escribir y guardar', async () => {
    prepararMotor.mockReturnValue(new Promise(() => {}))
    const onGuardar = await abrir()
    expect(screen.getByRole('status').textContent).toBe('Preparando el traductor…')
    escribir(es(), 'hola'); await pasar(PAUSA)
    fireEvent.click(screen.getByText('Guardar'))
    expect(onGuardar).toHaveBeenCalledWith({ nombre: 'hola', nombre_en: '' })
  })

  it('base · un formulario sin campos en inglés no menciona el traductor', async () => {
    await abrir({ campos: [campos[0]] })
    expect(screen.queryByRole('status')).toBeNull()
    expect(prepararMotor).not.toHaveBeenCalled()
  })
})

describe('casos borde', () => {
  it('CB-01 · al borrar el español se vacía el inglés, salvo que esté corregido', async () => {
    await abrir()
    escribir(es(), 'hola'); await pasar(PAUSA)
    escribir(es(), '')
    expect(en().value).toBe('')
    escribir(en(), 'mine')
    escribir(es(), 'x'); escribir(es(), ''); await pasar(PAUSA)
    expect(en().value).toBe('mine')
  })

  it('CB-02 · «Guardar» antes de tiempo espera la traducción y guarda las dos', async () => {
    const onGuardar = await abrir()
    escribir(es(), 'hola')
    fireEvent.click(screen.getByText('Guardar'))
    await pasar(0)
    expect(onGuardar).toHaveBeenCalledTimes(1)
    expect(onGuardar).toHaveBeenCalledWith({ nombre: 'hola', nombre_en: 'en hola' })
  })

  it('CB-02 · si el traductor se cuelga, igual guarda', async () => {
    motor.mockReturnValue(new Promise(() => {}))
    const onGuardar = await abrir()
    escribir(es(), 'hola')
    fireEvent.click(screen.getByText('Guardar'))
    await pasar(7999)
    expect(onGuardar).not.toHaveBeenCalled()
    await pasar(1)
    expect(onGuardar).toHaveBeenCalledWith({ nombre: 'hola', nombre_en: '' })
  })

  it('CB-03 · si la traducción falla, el inglés queda como estaba y se puede guardar', async () => {
    motor.mockRejectedValue(new Error('falló'))
    const onGuardar = await abrir({ inicial: { nombre: 'hola', nombre_en: 'hi' } })
    escribir(es(), 'otro'); await pasar(PAUSA)
    expect(en().value).toBe('hi')
    expect(screen.getByRole('status').textContent).toMatch(/no respondió/)
    fireEvent.click(screen.getByText('Guardar'))
    expect(onGuardar).toHaveBeenCalledWith({ nombre: 'otro', nombre_en: 'hi' })
  })
})
