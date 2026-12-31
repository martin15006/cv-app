// El traductor que trae Chrome (138 o más nuevo, en computador): gratis, sin llaves y dentro del equipo.
// Para cambiar de motor algún día basta con otro archivo que exporte `prepararMotor` igual a este.
const PAR = { sourceLanguage: 'es', targetLanguage: 'en' }

let preparado = null // se crea una sola vez y lo comparten todos los formularios

/**
 * Devuelve una función async (español) => inglés, o null si este navegador no traduce.
 * La primera vez Chrome descarga el idioma, y solo lo permite justo después de un clic o una tecla.
 */
export async function prepararMotor() {
  const Traductor = globalThis.Translator
  if (!Traductor) return null
  preparado ??= (async () => {
    if ((await Traductor.availability(PAR)) === 'unavailable') return null
    return Traductor.create(PAR)
  })()
  try {
    const traductor = await preparado
    return traductor && ((texto) => traductor.translate(texto))
  } catch (e) {
    preparado = null // que el próximo intento empiece de cero
    throw e
  }
}
