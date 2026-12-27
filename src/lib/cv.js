import { supabase } from './supabase.js'
import { ordenar, ordenarPorRango, ordenarTrabajos } from './util.js'

/** Trae todas las secciones del CV desde Supabase. */
export async function cargarCv() {
  const [perfil, experiencia, habilidades, proyectos, educacion, cursos, idiomas] =
    await Promise.all([
      supabase.from('perfil').select('*').single(),
      // Si la tabla aún no existe, llega data = null y la sección simplemente no sale.
      supabase.from('experiencia').select('*'),
      supabase.from('habilidades').select('*'),
      supabase.from('proyectos').select('*'),
      supabase.from('educacion').select('*'),
      supabase.from('cursos').select('*'),
      supabase.from('idiomas').select('*'),
    ])

  return {
    perfil: perfil.data,
    experiencia: ordenarTrabajos(experiencia.data),
    habilidades: ordenar(habilidades.data),
    proyectos: ordenarPorRango(proyectos.data),
    educacion: ordenar(educacion.data),
    cursos: ordenar(cursos.data),
    idiomas: ordenar(idiomas.data),
  }
}
