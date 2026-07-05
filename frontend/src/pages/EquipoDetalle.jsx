import { useEffect, useState } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import api from '../services/api'
import { CATEGORIAS } from '../constants'
import { useTemporadas } from '../hooks/useTemporadas'

function calcStats(partidos, id) {
  let PJ = 0, PG = 0, PE = 0, PP = 0, TF = 0, TC = 0
  partidos.forEach(p => {
    const esLocal = p.equipoLocal._id?.toString() === id || p.equipoLocal?.toString() === id
    const pF = esLocal ? p.resultado.puntosLocal : p.resultado.puntosVisitante
    const pC = esLocal ? p.resultado.puntosVisitante : p.resultado.puntosLocal
    PJ++; TF += pF; TC += pC
    if (pF > pC) PG++
    else if (pF === pC) PE++
    else PP++
  })
  return { PJ, PG, PE, PP, TF, TC, DT: TF - TC, Pts: PG * 3 + PE }
}

function StatsRow({ stats }) {
  return (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
      {[
        { label: 'PJ', val: stats.PJ, color: 'var(--text-primary)' },
        { label: 'PG', val: stats.PG, color: 'var(--green)' },
        { label: 'PE', val: stats.PE, color: 'var(--text-secondary)' },
        { label: 'PP', val: stats.PP, color: 'var(--accent)' },
        { label: 'Pts', val: stats.Pts, color: '#fbbf24' },
        { label: 'DT',  val: stats.DT > 0 ? `+${stats.DT}` : stats.DT, color: stats.DT >= 0 ? 'var(--green)' : 'var(--accent)' },
      ].map(({ label, val, color }) => (
        <div key={label} style={{ textAlign: 'center', minWidth: '2.5rem' }}>
          <div style={{ fontSize: '1.15rem', fontWeight: 700, color }}>{val}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
        </div>
      ))}
    </div>
  )
}

function CategoriaAccordion({ cat, stats, partidos, equipoId }) {
  const [abierto, setAbierto] = useState(false)

  return (
    <div className="card" style={{ marginBottom: '0.6rem', padding: 0, overflow: 'hidden' }}>
      <button
        onClick={() => setAbierto(a => !a)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0.85rem 1.25rem', background: 'none', border: 'none', cursor: 'pointer',
          gap: '1rem', flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="badge badge-programado">{cat}</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{partidos.length} partido{partidos.length !== 1 ? 's' : ''}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <StatsRow stats={stats} />
          <svg
            xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ color: 'var(--text-muted)', flexShrink: 0, transition: 'transform 0.2s', transform: abierto ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {abierto && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '0 1.25rem' }}>
          {partidos.map(p => {
            const esLocal = p.equipoLocal._id?.toString() === equipoId
            const rival = esLocal ? p.equipoVisitante : p.equipoLocal
            const pF = esLocal ? p.resultado.puntosLocal : p.resultado.puntosVisitante
            const pC = esLocal ? p.resultado.puntosVisitante : p.resultado.puntosLocal
            const gano = pF > pC, empato = pF === pC
            const color = gano ? 'var(--green)' : empato ? 'var(--text-secondary)' : 'var(--accent)'
            const label = gano ? 'G' : empato ? 'E' : 'P'
            return (
              <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>vs {rival.nombre}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    {new Date(p.fecha).toLocaleDateString('es-AR')}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontWeight: 700, color }}>{pF} – {pC}</span>
                  <span style={{ background: color, color: '#fff', borderRadius: '4px', padding: '0.15rem 0.45rem', fontSize: '0.7rem', fontWeight: 700 }}>{label}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function EquipoDetalle() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { activa } = useTemporadas()
  const [data, setData] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  const temporadaId = searchParams.get('temporada') || activa?._id

  useEffect(() => {
    if (!temporadaId) return
    setCargando(true)
    api.get(`/equipos/${id}?temporada=${temporadaId}`)
      .then(r => setData(r.data))
      .catch(err => setError(err.response?.status === 404 ? 'Equipo no encontrado.' : 'Error al cargar el equipo.'))
      .finally(() => setCargando(false))
  }, [id, temporadaId])

  if (cargando) return <PageLayout><div className="container"><p className="empty">Cargando...</p></div></PageLayout>
  if (error || !data) return <PageLayout><div className="container"><p className="empty" style={{ color: 'var(--accent)' }}>{error || 'Equipo no encontrado.'}</p></div></PageLayout>

  const { equipo, jugadores, partidosJugados, partidosPendientes } = data

  // Categorías en las que este equipo tiene partidos jugados
  const catsActivas = CATEGORIAS.filter(c => partidosJugados.some(p => p.categoria === c))
  const statsGlobal = calcStats(partidosJugados, id)

  return (
    <PageLayout>
      <div className="container">

        <div style={{ marginBottom: '0.5rem' }}>
          <Link to="/equipos" style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textDecoration: 'none' }}>
            ← Equipos
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h2 className="page-title" style={{ marginBottom: '0.25rem' }}>{equipo.nombre}</h2>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Entrenador: {equipo.entrenador}</span>
          </div>
        </div>

        {/* Stats por categoría */}
        {catsActivas.length === 0 ? (
          <div className="card" style={{ marginBottom: '2rem' }}>
            <p className="empty">Sin partidos jugados aún.</p>
          </div>
        ) : catsActivas.length === 1 ? (
          <div className="stats-grid" style={{ marginBottom: '2rem' }}>
            {[
              { label: 'Jugados',    val: statsGlobal.PJ,  color: 'var(--text-primary)' },
              { label: 'Ganados',    val: statsGlobal.PG,  color: 'var(--green)' },
              { label: 'Empatados',  val: statsGlobal.PE,  color: 'var(--text-secondary)' },
              { label: 'Perdidos',   val: statsGlobal.PP,  color: 'var(--accent)' },
              { label: 'Puntos',     val: statsGlobal.Pts, color: '#fbbf24' },
              { label: 'Diferencia', val: statsGlobal.DT > 0 ? `+${statsGlobal.DT}` : statsGlobal.DT, color: statsGlobal.DT >= 0 ? 'var(--green)' : 'var(--accent)' },
            ].map(({ label, val, color }) => (
              <div key={label} className="stat-card">
                <div className="stat-card__value" style={{ color }}>{val}</div>
                <div className="stat-card__label">{label}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ marginBottom: '2rem' }}>
            {catsActivas.map(cat => {
              const partidosCat = partidosJugados.filter(p => p.categoria === cat)
              const stats = calcStats(partidosCat, id)
              return <CategoriaAccordion key={cat} cat={cat} stats={stats} partidos={partidosCat} equipoId={id} />
            })}
          </div>
        )}

        <div className="grid-2">
          {/* Jugadores */}
          <div>
            <div className="card">
              <h3>Plantilla ({jugadores.length} jugadores)</h3>
              {jugadores.length === 0 ? (
                <p className="empty">Sin jugadores</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>#</th><th>Jugador</th><th>Categoría</th></tr>
                    </thead>
                    <tbody>
                      {jugadores.map((j, i) => (
                        <tr key={j._id}>
                          <td style={{ color: 'var(--text-muted)', width: '2.5rem' }}>{i + 1}</td>
                          <td><strong>{j.apellido}</strong>, {j.nombre}</td>
                          <td><span className="badge badge-programado">{j.categoria}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Partidos */}
          <div>
            {partidosPendientes.length > 0 && (
              <div className="card">
                <h3>Próximos partidos</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {partidosPendientes.map(p => {
                    const esLocal = p.equipoLocal._id?.toString() === id
                    const rival = esLocal ? p.equipoVisitante : p.equipoLocal
                    return (
                      <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                            vs <span style={{ color: 'var(--text-primary)' }}>{rival.nombre}</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            {new Date(p.fecha).toLocaleDateString('es-AR')} · {p.horario} · {p.lugar}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                          <span className="badge badge-programado">{p.categoria}</span>
                          <span className="badge badge-programado">{esLocal ? 'Local' : 'Visitante'}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="card">
              <h3>Historial ({partidosJugados.length} partidos)</h3>
              {partidosJugados.length === 0 ? (
                <p className="empty">Sin partidos jugados</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {[...partidosJugados].reverse().map(p => {
                    const esLocal = p.equipoLocal._id?.toString() === id
                    const rival = esLocal ? p.equipoVisitante : p.equipoLocal
                    const puntosEquipo = esLocal ? p.resultado.puntosLocal : p.resultado.puntosVisitante
                    const puntosRival = esLocal ? p.resultado.puntosVisitante : p.resultado.puntosLocal
                    const gano = puntosEquipo > puntosRival
                    const empato = puntosEquipo === puntosRival
                    const resultColor = gano ? 'var(--green)' : empato ? 'var(--text-secondary)' : 'var(--accent)'
                    const resultLabel = gano ? 'G' : empato ? 'E' : 'P'

                    return (
                      <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                            vs <span style={{ color: 'var(--text-primary)' }}>{rival.nombre}</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            {new Date(p.fecha).toLocaleDateString('es-AR')}
                            <span className="badge badge-programado" style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}>{p.categoria}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '1rem', color: resultColor }}>
                            {puntosEquipo} – {puntosRival}
                          </span>
                          <span style={{
                            background: resultColor,
                            color: '#fff',
                            borderRadius: '4px',
                            padding: '0.15rem 0.5rem',
                            fontSize: '0.7rem',
                            fontWeight: 700
                          }}>{resultLabel}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </PageLayout>
  )
}

export default EquipoDetalle
