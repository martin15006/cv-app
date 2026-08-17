// @vitest-environment jsdom
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Modal from './Modal.jsx'

describe('Modal', () => {
  it('NO se cierra al hacer clic en el fondo', () => {
    const onCerrar = vi.fn()
    const { container } = render(
      <Modal titulo="Editar proyecto" onCerrar={onCerrar}>contenido</Modal>
    )
    fireEvent.click(document.querySelector('.a-modal-bg'))
    expect(onCerrar).not.toHaveBeenCalled()
    void container
  })

  it('NO se cierra al hacer clic dentro del modal', () => {
    const onCerrar = vi.fn()
    render(<Modal titulo="Editar proyecto" onCerrar={onCerrar}>contenido</Modal>)
    fireEvent.click(document.querySelector('.a-modal'))
    expect(onCerrar).not.toHaveBeenCalled()
  })

  it('SÍ se cierra con el botón ✕', () => {
    const onCerrar = vi.fn()
    render(<Modal titulo="Editar proyecto" onCerrar={onCerrar}>contenido</Modal>)
    fireEvent.click(screen.getByLabelText('Cerrar'))
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })

  it('SÍ se cierra con la tecla Escape', () => {
    const onCerrar = vi.fn()
    render(<Modal titulo="Editar proyecto" onCerrar={onCerrar}>contenido</Modal>)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onCerrar).toHaveBeenCalledTimes(1)
  })
})
