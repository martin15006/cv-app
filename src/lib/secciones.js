// Configuración de las secciones editables.
// tipo: 'texto' (input) · 'area' (textarea de 1 párrafo) · 'lista' (textarea, uno por línea -> array)
//       'numero' · 'mes' (mes y año, se guarda como fecha del día 1)
// `tecnologias`: lista de herramientas; el traductor no toca los nombres («Vite», «Expo»).
// Los campos terminados en `_en` son la versión en inglés; si quedan vacíos se muestra el español.

export const SECCIONES = [
  {
    tabla: 'experiencia', titulo: 'Dónde he trabajado', singular: 'trabajo',
    campos: [
      { n: 'cargo', label: 'Cargo', tipo: 'texto', requerido: true },
      { n: 'cargo_en', label: 'Cargo (inglés)', tipo: 'texto' },
      { n: 'empresa', label: 'Empresa', tipo: 'texto', requerido: true },
      { n: 'ciudad', label: 'Ciudad', tipo: 'texto' },
      { n: 'desde', label: 'Desde', tipo: 'mes', requerido: true },
      { n: 'hasta', label: 'Hasta (vacío = sigo ahí)', tipo: 'mes' },
      { n: 'logros', label: 'Qué hice (uno por línea · «Nombre: explicación»)', tipo: 'lista' },
      { n: 'logros_en', label: 'Qué hice (inglés)', tipo: 'lista' },
    ],
  },
  {
    tabla: 'habilidades', titulo: 'Habilidades', singular: 'habilidad',
    campos: [
      { n: 'categoria', label: 'Categoría', tipo: 'texto' },
      { n: 'categoria_en', label: 'Categoría (inglés)', tipo: 'texto' },
      { n: 'items', label: 'Ítems (uno por línea)', tipo: 'lista', tecnologias: true },
      { n: 'items_en', label: 'Ítems (inglés)', tipo: 'lista' },
      { n: 'orden', label: 'Orden', tipo: 'numero' },
    ],
  },
  {
    tabla: 'proyectos', titulo: 'Proyectos', singular: 'proyecto',
    campos: [
      { n: 'titulo', label: 'Título', tipo: 'texto' },
      { n: 'titulo_en', label: 'Título (inglés)', tipo: 'texto' },
      { n: 'subtitulo', label: 'Subtítulo', tipo: 'texto' },
      { n: 'subtitulo_en', label: 'Subtítulo (inglés)', tipo: 'texto' },
      { n: 'stack', label: 'Tecnologías (una por línea)', tipo: 'lista', tecnologias: true },
      { n: 'stack_en', label: 'Tecnologías (inglés, solo si cambian)', tipo: 'lista' },
      { n: 'bullets', label: 'Logros (uno por línea)', tipo: 'lista' },
      { n: 'bullets_en', label: 'Logros (inglés)', tipo: 'lista' },
      { n: 'enlace', label: 'Enlace', tipo: 'texto' },
      { n: 'rango', label: 'Rango (S/A/B — ordena el CV; al PDF van los 4 primeros)', tipo: 'texto', upper: true },
      { n: 'orden', label: 'Orden dentro del mismo rango (1 va primero)', tipo: 'numero' },
    ],
  },
  {
    tabla: 'educacion', titulo: 'Educación', singular: 'estudio',
    campos: [
      { n: 'titulo', label: 'Título', tipo: 'texto' },
      { n: 'titulo_en', label: 'Título (inglés)', tipo: 'texto' },
      { n: 'institucion', label: 'Institución', tipo: 'texto' },
      { n: 'detalle', label: 'Detalle', tipo: 'texto' },
      { n: 'detalle_en', label: 'Detalle (inglés)', tipo: 'texto' },
      { n: 'orden', label: 'Orden', tipo: 'numero' },
    ],
  },
  {
    tabla: 'cursos', titulo: 'Cursos', singular: 'curso', contar: true,
    campos: [
      { n: 'nombre', label: 'Nombre', tipo: 'texto' },
      { n: 'nombre_en', label: 'Nombre (inglés)', tipo: 'texto' },
      { n: 'entidad', label: 'Entidad (el PDF agrupa por este campo)', tipo: 'texto' },
      { n: 'detalle', label: 'Detalle', tipo: 'texto' },
      { n: 'detalle_en', label: 'Detalle (inglés)', tipo: 'texto' },
      { n: 'orden', label: 'Orden', tipo: 'numero' },
    ],
  },
  {
    tabla: 'idiomas', titulo: 'Idiomas', singular: 'idioma',
    campos: [
      { n: 'idioma', label: 'Idioma', tipo: 'texto' },
      { n: 'idioma_en', label: 'Idioma (inglés)', tipo: 'texto' },
      { n: 'nivel', label: 'Nivel', tipo: 'texto' },
      { n: 'nivel_en', label: 'Nivel (inglés)', tipo: 'texto' },
      { n: 'orden', label: 'Orden', tipo: 'numero' },
    ],
  },
]

export const CAMPOS_PERFIL = [
  { n: 'nombre', label: 'Nombre', tipo: 'texto' },
  { n: 'titulo', label: 'Título', tipo: 'texto' },
  { n: 'titulo_en', label: 'Título (inglés)', tipo: 'texto' },
  { n: 'tagline', label: 'Presentación en una frase', tipo: 'texto' },
  { n: 'tagline_en', label: 'Presentación en una frase (inglés)', tipo: 'texto' },
  { n: 'perfil_texto', label: 'Perfil (párrafo)', tipo: 'area' },
  { n: 'perfil_texto_en', label: 'Perfil (inglés)', tipo: 'area' },
  { n: 'logros', label: 'Logros destacados (uno por línea)', tipo: 'lista' },
  { n: 'logros_en', label: 'Logros destacados (inglés)', tipo: 'lista' },
  { n: 'ubicacion', label: 'Ubicación', tipo: 'texto' },
  { n: 'telefono', label: 'Teléfono', tipo: 'texto' },
  { n: 'email', label: 'Email', tipo: 'texto' },
  { n: 'github', label: 'GitHub', tipo: 'texto' },
  { n: 'portafolio', label: 'Portafolio', tipo: 'texto' },
]
