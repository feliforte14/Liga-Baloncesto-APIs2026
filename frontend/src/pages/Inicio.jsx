import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import CategoryTabs from '../components/CategoryTabs'
import TemporadaSelector from '../components/TemporadaSelector'
import { useTemporadas } from '../hooks/useTemporadas'
import api from '../services/api'
import { CATEGORIAS } from '../constants'

function tiempoHasta(fechaStr) {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const fecha = new Date(fechaStr)
  fecha.setHours(0, 0, 0, 0)
  const diff = Math.round((fecha - hoy) / 86400000)
  if (diff === 0) return 'hoy'
  if (diff === 1) return 'mañana'
  if (diff > 1 && diff <= 7) return `en ${diff} días`
  return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })
}

function Inicio() {
  const { temporadas, activa } = useTemporadas()
  const [temporadaSel, setTemporadaSel] = useState(null)
  const [clasificacion, setClasificacion] = useState({})
  const [proximos, setProximos] = useState([])
  const [ultimoResultado, setUltimoResultado] = useState(null)
  const [statsHero, setStatsHero] = useState(null)
  const [categoria, setCategoria] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    if (activa && !temporadaSel) setTemporadaSel(activa)
  }, [activa])

  useEffect(() => {
    if (!temporadaSel) return
    setCargando(true)
    Promise.all([
      api.get(`/clasificacion?temporada=${temporadaSel._id}`),
      api.get(`/partidos?estado=programado&temporada=${temporadaSel._id}`),
      api.get(`/partidos?estado=jugado&temporada=${temporadaSel._id}`),
      api.get(`/equipos?temporada=${temporadaSel._id}`),
    ])
      .then(([rClasif, rProx, rJugados, rEquipos]) => {
        const data = rClasif.data.clasificacion
        const jugados = rJugados.data.partidos
        const programados = rProx.data.partidos

        setClasificacion(data)
        setProximos(programados)

        // Último resultado: el partido jugado más reciente
        if (jugados.length > 0) {
          const ultimo = [...jugados].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0]
          setUltimoResultado(ultimo)
        }

        // Stats para el hero
        const catsActivas = CATEGORIAS.filter(c => data[c]?.length > 0)
        setStatsHero({
          equipos: rEquipos.data.equipos.length,
          partidos: jugados.length + programados.length,
          categorias: catsActivas.length,
        })

        const primera = CATEGORIAS.find(c => data[c]?.length > 0)
        setCategoria(primera || '')
      })
      .catch(() => setCargando(false))
      .finally(() => setCargando(false))
  }, [temporadaSel])

  const categoriasDisponibles = CATEGORIAS.filter(c => clasificacion[c]?.length > 0)
  const filasClasif = clasificacion[categoria] || []
  const proximosFiltrados = proximos.filter(p => p.categoria === categoria).slice(0, 4)

  return (
    <PageLayout>
      {/* Hero */}
      <div className="hero">
        <div className="hero__eyebrow">
          {temporadaSel ? temporadaSel.nombre : 'Liga de Baloncesto Juvenil'}
        </div>
        <h1>Liga de <span>Baloncesto</span> Juvenil</h1>
        <p>Seguí todos los partidos, equipos y la clasificación en tiempo real</p>

        {statsHero && (
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat__value">{statsHero.equipos}</span>
              <span className="hero-stat__label">Equipos</span>
            </div>
            <div className="hero-stat__sep" />
            <div className="hero-stat">
              <span className="hero-stat__value">{statsHero.partidos}</span>
              <span className="hero-stat__label">Partidos</span>
            </div>
            <div className="hero-stat__sep" />
            <div className="hero-stat">
              <span className="hero-stat__value">{statsHero.categorias}</span>
              <span className="hero-stat__label">Categorías</span>
            </div>
          </div>
        )}
      </div>

      <div className="container">
        {cargando ? (
          <p className="empty">Cargando...</p>
        ) : (
          <>
            {/* Último resultado */}
            {ultimoResultado && (
              <div className="ultimo-resultado">
                <span className="ultimo-resultado__label">Último resultado</span>
                <div className="ultimo-resultado__match">
                  <span className="ultimo-resultado__team">{ultimoResultado.equipoLocal?.nombre}</span>
                  <div className="ultimo-resultado__score">
                    <span>{ultimoResultado.resultado.puntosLocal}</span>
                    <span className="ultimo-resultado__score-sep">—</span>
                    <span>{ultimoResultado.resultado.puntosVisitante}</span>
                  </div>
                  <span className="ultimo-resultado__team ultimo-resultado__team--right">
                    {ultimoResultado.equipoVisitante?.nombre}
                  </span>
                </div>
                <div className="ultimo-resultado__meta">
                  <span className="badge badge-programado">{ultimoResultado.categoria}</span>
                  <span>·</span>
                  <span>{new Date(ultimoResultado.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: 'long' })}</span>
                  <span>·</span>
                  <span>{ultimoResultado.lugar}</span>
                </div>
              </div>
            )}

            <div className="page-header" style={{ marginBottom: '0.5rem' }}>
              <CategoryTabs
                categorias={categoriasDisponibles}
                activa={categoria}
                onChange={setCategoria}
              />
              <TemporadaSelector temporadas={temporadas} seleccionada={temporadaSel} onChange={t => { setTemporadaSel(t); setCategoria('') }} />
            </div>

            <div className="grid-2">

              {/* Clasificación */}
              <div>
                <div className="card">
                  <h3 style={{ marginBottom: '1rem' }}>Clasificación — {categoria}</h3>
                  {filasClasif.length === 0 ? (
                    <p className="empty">Sin datos disponibles</p>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Equipo</th>
                          <th>PJ</th>
                          <th>Pts</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filasClasif.map(fila => (
                          <tr key={fila._id} className={fila.posicion === 1 ? 'row-leader' : ''}>
                            <td className={fila.posicion <= 3 ? `pos-${fila.posicion}` : ''}>{fila.posicion}</td>
                            <td>{fila.posicion === 1 ? <strong>{fila.equipo}</strong> : fila.equipo}</td>
                            <td>{fila.PJ}</td>
                            <td><strong style={{ color: '#f97316' }}>{fila.Pts}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div style={{ marginTop: '1rem' }}>
                    <Link to="/clasificacion"><button className="btn btn-secondary btn-sm">Ver completa →</button></Link>
                  </div>
                </div>
              </div>

              {/* Partidos */}
              <div>
                <div className="card">
                  <h3 style={{ marginBottom: '1rem' }}>Próximos partidos — {categoria}</h3>
                  {proximosFiltrados.length === 0 ? (
                    <p className="empty">Sin partidos programados</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {proximosFiltrados.map(p => (
                        <div key={p._id} className="partido-preview">
                          <div className="partido-preview__teams">
                            <span>{p.equipoLocal?.nombre}</span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>vs</span>
                            <span style={{ textAlign: 'right' }}>{p.equipoVisitante?.nombre}</span>
                          </div>
                          <div className="partido-preview__meta">
                            <span className="partido-preview__cuando">{tiempoHasta(p.fecha)}</span>
                            <span>· {p.horario} · {p.lugar}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop: '1rem' }}>
                    <Link to="/partidos"><button className="btn btn-secondary btn-sm">Ver todos →</button></Link>
                  </div>
                </div>
              </div>

            </div>
          </>
        )}
      </div>
    </PageLayout>
  )
}

export default Inicio
