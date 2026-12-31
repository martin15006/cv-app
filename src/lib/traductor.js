// Traduce los textos del CV de español a inglés con el motor que se le pase (hoy, el de Chrome).
// El motor es bueno con frases cortas, pero a secas comete errores que en un CV salen caros
// («Bachiller Académico» -> «Academic Bachelor») y pierde mayúsculas («node.js», «Supbase»).
// Por eso aquí se hacen tres cosas alrededor de él:
//   1. Lo que ya tenía un inglés revisado se reutiliza en vez de volver a traducirse.
//   2. Unas pocas palabras que el motor traduce mal van resueltas de antemano.
//   3. Al final se devuelven las mayúsculas y los nombres propios.
// Funciones puras: no tocan la pantalla ni la base, así se prueban sin navegador.

// Se cambian ANTES de traducir; el motor deja pasar lo que ya está en inglés.
const GLOSARIO = [
  [/\bbachiller(ato)?( acad[ée]mico| t[ée]cnico)?\b/giu, 'high school diploma'],
  [/\ben curso\b/giu, 'in progress'],
  [/\b[Rr]egional (\p{Lu}\p{L}+)/gu, '$1 Region'],
  [/\bvisualizaci[óo]n de datos\b/giu, 'data visualization'],
  [/\bhojas de c[áa]lculo\b/giu, 'spreadsheets'],
  [/\baislamientos\b/giu, 'patient isolation'],
  [/\bcelador\b/giu, 'guard'],
  [/\bdesde el celular\b/giu, 'from a phone'],
]
// Palabras que, solas, el motor confunde («Proyecto» -> «DRAFT», «Lenguajes» -> «Idioms»).
const SOLAS = { proyecto: 'project', proyectos: 'projects', lenguajes: 'languages', herramientas: 'tools', voz: 'voice', redes: 'networking', pruebas: 'testing' }

// Cortes: « · », « — », «: » y fin de frase. Cada pedazo se traduce solo y la puntuación queda igual.
const CORTES = /(\s+[·—]\s+|:\s+|(?<=[.!?])\s+(?=\p{Lu}))/u

const VACIAS_ES = new Set('a al ante con de del desde e el en entre la las lo los o para por según sin sobre su sus u un una y'.split(' '))
const VACIAS_EN = new Set('a an and as at by for from in into of on or the to with'.split(' '))
// En inglés van siempre con mayúscula, aunque en español no.
const FIJAS_EN = new Set(['I', 'English', 'Spanish', 'French', 'Portuguese', 'Colombia', 'Colombian'])

const palabras = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}.+#_-]*/gu) ?? []).map((p) => p.replace(/[.-]+$/, ''))
const enMayuscula = (p) => /^[\p{Lu}\p{N}]/u.test(p)
const esSigla = (p) => !/\p{Ll}/u.test(p)
const capital = (t) => t.replace(/\p{L}/u, (l) => l.toUpperCase())
const PALABRA_EN = /[\p{L}\p{N}][\p{L}\p{N}'’]*/gu

/** «Implementación de Soluciones de Inteligencia»: todas sus palabras importantes van con mayúscula. */
function esTitulo(texto) {
  if (/,|\.$/.test(texto.trim())) return false
  const importantes = palabras(texto).filter((p) => !VACIAS_ES.has(p.toLowerCase()))
  return importantes.every(enMayuscula) && importantes.filter((p) => !esSigla(p)).length > 1
}

/** Siglas, números y listas de tecnologías («Node.js, Express, EJS.») se dejan como están. */
function noSeTraduce(texto) {
  if (!/\p{Ll}{2,}/u.test(texto)) return true
  return /^[^\s,]+(, [^\s,]+)+\.?$/u.test(texto) && palabras(texto).every(enMayuscula)
}

/** ¿El motor solo deformó un nombre? «Supabase» -> «Supbase», «Proyexis» -> «PROJEXIS». */
function esNombreDeformado(es, en) {
  if (/\s/.test(es) || !enMayuscula(es) || !esSigla(en)) return false
  const a = es.toLowerCase()
  const b = [...en.toLowerCase()]
  let iguales = 0
  for (const letra of a) { const i = b.indexOf(letra); if (i >= 0) { iguales++; b.splice(i, 1) } }
  return iguales / a.length > 0.7
}

/** Devuelve al inglés las mayúsculas del español: inicio, títulos y nombres propios. */
export function pulir(es, en) {
  let salida = en.trim()
  if (esNombreDeformado(es, salida)) return es
  if (esSigla(salida) && !esSigla(es)) salida = salida.toLowerCase().replace(/\bai\b/g, 'AI')

  const lista = palabras(es)
  const titulo = esTitulo(es)
  // Con varios nombres propios («Encuentro Nacional de Semilleros») las mayúsculas del motor son buenas.
  const conNombres = lista.slice(1).filter((p) => enMayuscula(p) && !esSigla(p)).length > 2
  if (titulo) {
    salida = salida.replace(PALABRA_EN, (p, i) => (i > 0 && VACIAS_EN.has(p.toLowerCase()) ? p.toLowerCase() : capital(p)))
  } else if (!conNombres) {
    // El motor a veces convierte una frase en título; se deshace salvo siglas y palabras fijas.
    const largas = (salida.match(PALABRA_EN) ?? []).filter((p) => !VACIAS_EN.has(p.toLowerCase()) && !esSigla(p))
    if (largas.length > 1 && largas.filter(enMayuscula).length / largas.length > 0.6) {
      salida = salida.replace(PALABRA_EN, (p) => (esSigla(p) || FIJAS_EN.has(p) ? p : p.toLowerCase()))
    }
  }

  // Una palabra idéntica en los dos idiomas se escribe como venía («Node.js», «frontend», «SENNOVA»).
  lista.forEach((p, i) => {
    const raro = /\p{Ll}\p{Lu}|\p{Lu}{2}|\p{L}[.#+_-][\p{L}\p{N}]/u.test(p)
    if (!raro && (i === 0 || titulo)) return
    const literal = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    salida = salida.replace(new RegExp(`(?<![\\p{L}\\p{N}])${literal}(?![\\p{L}\\p{N}])`, 'giu'), p)
  })

  const primera = es.trim().match(/\p{L}/u)?.[0] ?? ''
  if (/\p{Lu}/u.test(primera)) return capital(salida)
  const inicio = palabras(salida)[0] ?? ''
  if (lista.includes(inicio) || esSigla(inicio) || FIJAS_EN.has(inicio)) return salida
  return salida.replace(/[\p{L}-]+/u, (p) => p.toLowerCase())
}

// Para reconocer un texto aunque solo se le corrija una tilde, una mayúscula o un punto.
const clave = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim()

const trozos = (t) => t.split(CORTES).filter((_, i) => i % 2 === 0)

/**
 * Traducciones que ya existen: Map español -> inglés, por línea y por frase.
 * Así, al cambiar un renglón de una lista, los demás conservan el inglés que ya estaba revisado.
 */
export function crearMemoria(filas, campos) {
  const memoria = new Map()
  for (const fila of filas ?? []) {
    for (const campo of campos) {
      const lineas = (v) => [v ?? []].flat().flatMap((t) => t.split('\n'))
      const es = lineas(fila?.[campo])
      const en = lineas(fila?.[`${campo}_en`])
      if (es.length !== en.length) continue
      es.forEach((linea, i) => {
        if (!linea.trim() || !en[i].trim()) return
        memoria.set(clave(linea), en[i].trim())
        const a = trozos(linea)
        const b = trozos(en[i])
        if (a.length > 1 && a.length === b.length) {
          a.forEach((t, n) => { if (!memoria.has(clave(t))) memoria.set(clave(t), b[n].trim()) })
        }
      })
    }
  }
  return memoria
}

async function traducirLinea(linea, motor, memoria, tecnologias) {
  const guardada = memoria.get(clave(linea))
  if (guardada) return guardada
  // En las listas de tecnologías, una sola palabra sin tilde es casi siempre un nombre («Vite», «Expo»).
  if (tecnologias && /^[\w.+#-]+$/.test(linea) && !SOLAS[linea.toLowerCase()]) return linea
  const partes = linea.split(CORTES)
  for (let i = 0; i < partes.length; i += 2) {
    const es = partes[i].trim()
    if (!es || noSeTraduce(es)) continue
    const conocida = memoria.get(clave(es)) ?? (SOLAS[es.toLowerCase()] && pulir(es, SOLAS[es.toLowerCase()]))
    if (conocida) { partes[i] = conocida; continue }
    const preparado = GLOSARIO.reduce((t, [patron, cambio]) => t.replace(patron, cambio), es)
    partes[i] = pulir(es, await motor(preparado))
  }
  return partes.join('')
}

/**
 * Traduce un texto conservando sus líneas. `motor` es una función async (texto) => texto.
 * `tecnologias`: el campo es una lista de herramientas, donde los nombres no se tocan.
 */
export async function traducir(texto, motor, { memoria = new Map(), tecnologias = false } = {}) {
  const salida = []
  for (const l of String(texto ?? '').split('\n')) {
    salida.push(l.trim() ? await traducirLinea(l.trim(), motor, memoria, tecnologias) : '')
  }
  return salida.join('\n')
}
