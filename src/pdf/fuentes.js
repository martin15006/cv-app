// La tipografía del PDF. Vite convierte cada archivo en una dirección que el navegador puede pedir.
// Atkinson Hyperlegible: se lee fácil y no junta «f» con «i». Las letras unidas salen mal al
// copiar o leer el texto del PDF («perfles»), y eso confunde a los filtros de las empresas.
import { Font } from '@react-pdf/renderer'
import normal from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff'
import negrita from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff'

export const FUENTE = 'Atkinson Hyperlegible'

Font.register({
  family: FUENTE,
  fonts: [{ src: normal }, { src: negrita, fontWeight: 700 }],
})

// No partir palabras ni direcciones: cada una baja entera a la línea siguiente.
Font.registerHyphenationCallback((palabra) => [palabra])
