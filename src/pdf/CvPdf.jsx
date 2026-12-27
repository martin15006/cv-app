import { Document, Page, View, Text, StyleSheet, Link } from '@react-pdf/renderer'
import { FUENTE } from './fuentes.js'
import i18n from '../lib/i18n.js'
import {
  periodo, partirLogro, proyectosParaPdf, enlaceCorto, enlaceCompleto, agruparPorEntidad,
} from '../lib/util.js'

// La fuente no trae flechas ni el signo de infinito.
const clean = (t) => (t ?? '').toString().replace(/↔/g, '-').replace(/∞/g, 'inf')

const C = { tinta: '#15121f', texto: '#35323f', suave: '#6b6778', linea: '#dcd8e6', violeta: '#5b3fb0' }

const s = StyleSheet.create({
  pagina: { paddingTop: 34, paddingBottom: 34, paddingHorizontal: 40, fontFamily: FUENTE, fontSize: 9, lineHeight: 1.4, color: C.texto },
  nombre: { fontSize: 23, fontWeight: 700, color: C.tinta, lineHeight: 1.2 },
  titulo: { fontSize: 11.5, fontWeight: 700, color: C.violeta, marginTop: 2 },
  tagline: { fontSize: 9.5, color: C.texto, marginTop: 1 },
  contacto: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, fontSize: 8.5, color: C.suave },
  dato: { marginRight: 12 },
  enlace: { color: C.suave, textDecoration: 'none' },
  // Regla del encabezado: un tramo grueso y el resto fino.
  regla: { flexDirection: 'row', alignItems: 'center', marginTop: 9 },
  reglaGruesa: { width: 56, height: 3, backgroundColor: C.violeta },
  reglaFina: { flexGrow: 1, height: 0.8, backgroundColor: C.linea },

  cabecera: { flexDirection: 'row', alignItems: 'center', marginTop: 11, marginBottom: 5 },
  rombo: { width: 5, height: 5, backgroundColor: C.violeta, transform: 'rotate(45deg)', marginRight: 7 },
  // Sin separar las letras: al leer el PDF, «P E R F I L» no se reconoce como una palabra.
  cabeceraTexto: { fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: C.tinta, marginRight: 8 },
  cabeceraLinea: { flexGrow: 1, height: 0.8, backgroundColor: C.linea },

  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  fuerte: { fontSize: 10, fontWeight: 700, color: C.tinta },
  derecha: { fontSize: 8.5, color: C.violeta, marginLeft: 10 },
  meta: { fontSize: 8.5, color: C.suave },
  vineta: { flexDirection: 'row', marginTop: 1.5 },
  punto: { width: 9, color: C.violeta },
  vinetaTexto: { flex: 1 },
  negrita: { fontWeight: 700, color: C.tinta },
  item: { marginBottom: 6 },
  par: { flexDirection: 'row', marginBottom: 3 },
  parClave: { width: 112, fontWeight: 700, color: C.tinta, paddingRight: 8 },
  parValor: { flex: 1 },
})

function Titulo({ children }) {
  return (
    <View style={s.cabecera}>
      <View style={s.rombo} />
      <Text style={s.cabeceraTexto}>{children}</Text>
      <View style={s.cabeceraLinea} />
    </View>
  )
}

/**
 * Una sección del PDF. `bloques` = [{ id, cabeza, resto }].
 * El título viaja pegado a la cabeza del primer bloque, así nunca queda solo al final de una página;
 * el `resto` sí puede pasar a la siguiente si el bloque es muy largo.
 */
function Seccion({ titulo, bloques }) {
  if (!bloques.length) return null
  const [primero, ...demas] = bloques
  return (
    <View>
      <View wrap={false}>
        <Titulo>{titulo}</Titulo>
        {primero.cabeza}
      </View>
      {primero.resto}
      {demas.map((b) => (
        <View key={b.id}>
          <View wrap={false}>{b.cabeza}</View>
          {b.resto}
        </View>
      ))}
    </View>
  )
}

function Vineta({ texto }) {
  const [nombre, resto] = partirLogro(clean(texto))
  return (
    <View style={s.vineta} wrap={false}>
      <Text style={s.punto}>•</Text>
      <Text style={s.vinetaTexto}>
        {nombre ? <Text style={s.negrita}>{nombre}: </Text> : null}
        {resto}
      </Text>
    </View>
  )
}

/** Parte un bloque con viñetas: el encabezado y la primera van juntos. */
function conVinetas(id, encabezado, vinetas = []) {
  const [primera, ...demas] = vinetas
  return {
    id,
    cabeza: (
      <View style={demas.length ? undefined : s.item}>
        {encabezado}
        {primera ? <Vineta texto={primera} /> : null}
      </View>
    ),
    resto: demas.length ? <View style={s.item}>{demas.map((v, i) => <Vineta key={i} texto={v} />)}</View> : null,
  }
}

function Par({ clave, valor }) {
  return (
    <View style={s.par}>
      <Text style={s.parClave}>{clean(clave)}</Text>
      <Text style={s.parValor}>{clean(valor)}</Text>
    </View>
  )
}

export default function CvPdf({ cv, idioma = 'es' }) {
  const t = i18n.getFixedT(idioma)
  const p = cv.perfil || {}

  const datos = []
  if (p.ubicacion) datos.push(<Text key="u" style={s.dato}>{clean(p.ubicacion)}</Text>)
  if (p.telefono) datos.push(<Text key="t" style={s.dato}>{clean(p.telefono)}</Text>)
  if (p.email) datos.push(<Link key="m" src={`mailto:${p.email}`} style={[s.dato, s.enlace]}>{clean(p.email)}</Link>)
  for (const [clave, valor] of [['g', p.github], ['w', p.portafolio]]) {
    if (valor) datos.push(<Link key={clave} src={enlaceCompleto(valor)} style={[s.dato, s.enlace]}>{enlaceCorto(valor)}</Link>)
  }

  const trabajos = (cv.experiencia || []).map((w) =>
    conVinetas(
      w.id,
      <View>
        <View style={s.fila}>
          <Text style={s.fuerte}>{clean(w.cargo)}</Text>
          <Text style={s.derecha}>{periodo(w, idioma)}</Text>
        </View>
        <Text style={s.meta}>{clean([w.empresa, w.ciudad].filter(Boolean).join(' · '))}</Text>
      </View>,
      w.logros || [],
    ),
  )

  const logros = (p.logros || []).length
    ? [{ id: 'logros', cabeza: <View>{p.logros.map((l, i) => <Vineta key={i} texto={l} />)}</View> }]
    : []

  const proyectos = proyectosParaPdf(cv.proyectos).map((pr) =>
    conVinetas(
      pr.id,
      <View>
        <View style={s.fila}>
          <Text style={[s.fuerte, { flex: 1 }]}>{clean(pr.titulo)}</Text>
          {pr.enlace ? <Link src={enlaceCompleto(pr.enlace)} style={[s.derecha, s.enlace]}>{enlaceCorto(pr.enlace)}</Link> : null}
        </View>
        {pr.subtitulo || pr.stack?.length ? (
          <Text style={s.meta}>{clean([pr.subtitulo, (pr.stack || []).join(', ')].filter(Boolean).join(' · '))}</Text>
        ) : null}
      </View>,
      pr.bullets || [],
    ),
  )

  const stack = (cv.habilidades || []).map((h) => ({
    id: h.id,
    cabeza: <Par clave={h.categoria} valor={(h.items || []).join(' · ')} />,
  }))

  const educacion = (cv.educacion || []).map((e) => ({
    id: e.id,
    cabeza: (
      <View style={{ marginBottom: 4 }}>
        <Text style={s.fuerte}>{clean(e.titulo)}</Text>
        <Text style={s.meta}>{clean([e.institucion, e.detalle].filter(Boolean).join(' · '))}</Text>
      </View>
    ),
  }))

  const idiomas = (cv.idiomas || []).length
    ? [{
        id: 'idiomas',
        cabeza: (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {cv.idiomas.map((i) => (
              <Text key={i.id} style={s.dato}>
                <Text style={s.negrita}>{clean(i.idioma)}: </Text>
                {clean(i.nivel)}
              </Text>
            ))}
          </View>
        ),
      }]
    : []

  const cursos = agruparPorEntidad(cv.cursos).map((g) => ({
    id: g.entidad || 'otros',
    cabeza: (
      <Par
        clave={g.entidad}
        valor={g.cursos.map((c) => (c.detalle ? `${c.nombre} (${c.detalle})` : c.nombre)).join('\n')}
      />
    ),
  }))

  return (
    <Document author={clean(p.nombre)} title={`CV ${clean(p.nombre)}`} language={idioma}>
      <Page size="A4" style={s.pagina}>
        <Text style={s.nombre}>{clean(p.nombre)}</Text>
        <Text style={s.titulo}>{clean(p.titulo)}</Text>
        {p.tagline ? <Text style={s.tagline}>{clean(p.tagline)}</Text> : null}
        <View style={s.contacto}>{datos}</View>
        <View style={s.regla}>
          <View style={s.reglaGruesa} />
          <View style={s.reglaFina} />
        </View>

        <Seccion titulo={t('titulos.perfil')} bloques={p.perfil_texto ? [{ id: 'perfil', cabeza: <Text>{clean(p.perfil_texto)}</Text> }] : []} />
        <Seccion titulo={t('titulos.trabajo')} bloques={trabajos} />
        <Seccion titulo={t('titulos.logros')} bloques={logros} />
        <Seccion titulo={t('titulos.proyectos')} bloques={proyectos} />
        <Seccion titulo={t('titulos.stack')} bloques={stack} />
        <Seccion titulo={t('titulos.educacion')} bloques={educacion} />
        <Seccion titulo={t('titulos.idiomas')} bloques={idiomas} />
        <Seccion titulo={t('titulos.cursos')} bloques={cursos} />
      </Page>
    </Document>
  )
}
