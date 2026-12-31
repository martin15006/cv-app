import { describe, it, expect, vi, afterEach } from 'vitest'
import { traducir, crearMemoria, pulir } from './traductor.js'

// Motor de mentira: responde lo que el de Chrome respondió de verdad al medirlo.
const RESPUESTAS = {
  'high school diploma': 'high school diploma',
  'Seguridad de Terminales': 'terminal security',
  'Desarrollador de software': 'software developer',
  'Supabase': 'SUPBASE',
}
const motor = vi.fn(async (t) => RESPUESTAS[t] ?? `en(${t})`)
afterEach(() => { motor.mockClear(); vi.unstubAllGlobals(); vi.resetModules() })

describe('traducir', () => {
  it('HU-01.3 · salen las mismas líneas, en el mismo orden', async () => {
    const salida = await traducir('uno\n\ndos\ntres', motor)
    expect(salida.split('\n')).toEqual(['en(uno)', '', 'en(dos)', 'en(tres)'])
  })

  it('HU-01.1 · «Bachiller Académico» no sale como título universitario', async () => {
    expect(await traducir('Bachiller Académico', motor)).toBe('High School Diploma')
  })

  it('HU-01.1 · siglas, números y listas de tecnologías quedan iguales', async () => {
    for (const t of ['SENA', '2026', 'Node.js, Express, EJS.']) expect(await traducir(t, motor)).toBe(t)
    expect(motor).not.toHaveBeenCalled()
  })

  it('HU-01.1 · en un campo de tecnologías no se tocan los nombres, pero «Voz» sí se traduce', async () => {
    expect(await traducir('Vite\nExpo\nVoz', motor, { tecnologias: true })).toBe('Vite\nExpo\nVoice')
  })

  it('HU-01.1 · la puntuación del CV se conserva', async () => {
    expect(await traducir('hola · adiós', motor)).toBe('en(hola) · en(adiós)')
  })
})

describe('pulir', () => {
  it('HU-01.1 · devuelve mayúsculas de inicio, títulos y nombres propios', () => {
    expect(pulir('Desarrollador de software', 'software developer')).toBe('Software developer')
    expect(pulir('Seguridad de Terminales', 'terminal security')).toBe('Terminal Security')
    expect(pulir('Hecho con Node.js y EJS para el SENA', 'made with node.js and ejs for sena')).toBe('Made with Node.js and EJS for SENA')
    expect(pulir('Proyexis', 'PROJEXIS')).toBe('Proyexis')
    expect(pulir('Autenticación con roles y bloqueo', 'Authentication with Roles and Blocking')).toBe('Authentication with roles and blocking')
  })
})

describe('memoria', () => {
  const filas = [{ logros: ['Hice esto', 'Hice aquello'], logros_en: ['I did this', 'I did that'], nombre: 'Defensa de la red', nombre_en: 'Network Defense' }]

  it('HU-01.4 · al cambiar un renglón, los demás conservan su inglés revisado', async () => {
    const memoria = crearMemoria(filas, ['logros', 'nombre'])
    expect(await traducir('Hice esto\nNuevo', motor, { memoria })).toBe('I did this\nEn(Nuevo)')
  })

  it('HU-01.4 · un renglón con varias frases conserva su inglés aunque este tenga otra cantidad', async () => {
    const memoria = crearMemoria([{ logros: ['Avisos: desde el celular. Con roles.'], logros_en: ['Phone reports with roles.'] }], ['logros'])
    expect(await traducir('Avisos: desde el celular. Con roles.', motor, { memoria })).toBe('Phone reports with roles.')
  })

  it('HU-01.4 · corregir una tilde o un punto no pierde el inglés revisado', async () => {
    const memoria = crearMemoria(filas, ['nombre'])
    expect(await traducir('Defensa de la réd.', motor, { memoria })).toBe('Network Defense')
  })

  it('base · si las líneas no cuadran no se inventa la pareja', () => {
    expect(crearMemoria([{ logros: ['a', 'b'], logros_en: ['x'] }], ['logros']).size).toBe(0)
  })
})

describe('motor de Chrome', () => {
  it('HU-02.1 · sin traductor, o si no hay ese par de idiomas, devuelve null', async () => {
    vi.stubGlobal('Translator', undefined)
    expect(await (await import('./motorChrome.js')).prepararMotor()).toBeNull()
    vi.resetModules()
    vi.stubGlobal('Translator', { availability: async () => 'unavailable', create: vi.fn() })
    expect(await (await import('./motorChrome.js')).prepararMotor()).toBeNull()
  })

  it('CB-03 · si falla al prepararse, el siguiente intento empieza de cero', async () => {
    const create = vi.fn().mockRejectedValueOnce(new Error('sin clic')).mockResolvedValue({ translate: async (t) => `ok ${t}` })
    vi.stubGlobal('Translator', { availability: async () => 'downloadable', create })
    const { prepararMotor } = await import('./motorChrome.js')
    await expect(prepararMotor()).rejects.toThrow('sin clic')
    expect(await (await prepararMotor())('x')).toBe('ok x')
    await prepararMotor()
    expect(create).toHaveBeenCalledTimes(2) // el tercero reutiliza el que ya sirve
  })
})
