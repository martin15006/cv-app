// Textos FIJOS de la web y del PDF (títulos, botones, etiquetas), en español e inglés.
// Los contenidos del CV viven en la base de datos y los traduce idioma.js.
// Para sumar otro idioma: copiar un bloque, traducirlo y añadir su botón.
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const es = {
  titulos: {
    perfil: 'Perfil profesional',
    trabajo: 'Dónde he trabajado',
    logros: 'Logros',
    stack: 'Stack técnico',
    proyectos: 'Proyectos',
    educacionIdiomas: 'Educación e idiomas',
    educacion: 'Educación',
    idiomas: 'Idiomas',
    cursos: 'Cursos y certificaciones',
  },
  etiquetas: {
    ventana: 'sistema // ficha_de_jugador',
    jugador: 'jugador desbloqueado',
    status: 'status',
    trabajo: 'experiencia',
    logros: 'trofeos',
    stack: 'habilidades',
    proyectos: 'proyectos = quests',
    registro: 'registro',
    educacion: 'educación',
    idiomas: 'idiomas',
    cursos: 'formación complementaria',
    ticker: ['root@monarca', 'ARQUITECTO DEL SISTEMA', 'SISTEMA : DESPIERTO', 'NIVEL : ∞'],
  },
  hero: {
    contactar: 'Contactar',
    descargar: 'Descargar PDF',
    generando: 'Generando…',
    disponible: 'Abierto a oportunidades',
    clase: 'Clase',
    claseDetalle: 'web + móvil',
    stackBase: 'Stack base',
    proyectos: 'Proyectos',
    realizados: '{{total}} realizados',
  },
  contacto: { ubicacion: 'Ubicación', telefono: 'Teléfono', email: 'Email', portafolio: 'Portafolio' },
  proyecto: { sinEnlace: 'Proyecto formativo / personal' },
  pdf: { error: 'No se pudo generar el PDF: ' },
}

const en = {
  titulos: {
    perfil: 'Professional profile',
    trabajo: 'Work experience',
    logros: 'Achievements',
    stack: 'Tech stack',
    proyectos: 'Projects',
    educacionIdiomas: 'Education and languages',
    educacion: 'Education',
    idiomas: 'Languages',
    cursos: 'Courses and certifications',
  },
  etiquetas: {
    ventana: 'system // player_card',
    jugador: 'player unlocked',
    status: 'status',
    trabajo: 'experience',
    logros: 'trophies',
    stack: 'skills',
    proyectos: 'projects = quests',
    registro: 'record',
    educacion: 'education',
    idiomas: 'languages',
    cursos: 'further training',
    ticker: ['root@monarca', 'SYSTEM ARCHITECT', 'SYSTEM : AWAKE', 'LEVEL : ∞'],
  },
  hero: {
    contactar: 'Contact',
    descargar: 'Download PDF',
    generando: 'Generating…',
    disponible: 'Open to opportunities',
    clase: 'Class',
    claseDetalle: 'web + mobile',
    stackBase: 'Core stack',
    proyectos: 'Projects',
    realizados: '{{total}} completed',
  },
  contacto: { ubicacion: 'Location', telefono: 'Phone', email: 'Email', portafolio: 'Portfolio' },
  proyecto: { sinEnlace: 'Training / personal project' },
  pdf: { error: 'The PDF could not be generated: ' },
}

i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: 'es',
  fallbackLng: 'es',
  initAsync: false,
  interpolation: { escapeValue: false }, // React ya escapa el texto
})

export default i18n
