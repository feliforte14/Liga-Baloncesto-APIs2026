import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import TemporadaSelector from '../components/TemporadaSelector'
import { useTemporadas } from '../hooks/useTemporadas'
import api from '../services/api'

function Equipos() {
  const { temporadas, activa } = useTemporadas()
  const [temporadaSel, setTemporadaSel] = useState(null)
  const [equipos, setEquipos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (activa && !temporadaSel) setTemporadaSel(activa)
  }, [activa])

  useEffect(() => {
    if (!temporadaSel) return
    setCargando(true)
    setError(null)
    api.get(`/equipos?temporada=${temporadaSel._id}`)
      .then(r => setEquipos(r.data.equipos))
      .catch(() => setError('No se pudieron cargar los equipos.'))
      .finally(() => setCargando(false))
  }, [temporadaSel])

  return (
    <PageLayout>
      <div className="container">
        <div className="page-header">
          <h2 className="page-title" style={{ marginBottom: 0 }}>Equipos</h2>
          <TemporadaSelector temporadas={temporadas} seleccionada={temporadaSel} onChange={t => setTemporadaSel(t)} />
        </div>

        {cargando ? (
          <p className="empty">Cargando...</p>
        ) : error ? (
          <p className="empty" style={{ color: 'var(--accent)' }}>{error}</p>
        ) : equipos.length === 0 ? (
          <p className="empty">No hay equipos registrados.</p>
        ) : (
          <div className="team-grid">
            {equipos.map(e => (
              <Link key={e._id} to={`/equipos/${e._id}?temporada=${temporadaSel._id}`} style={{ textDecoration: 'none' }}>
                <div className="team-card">
                  <div className="team-card__name">{e.nombre}</div>
                  <div className="team-card__coach">{e.entrenador}</div>
                  <div className="team-card__count">
                    {e.jugadores ?? 0} jugador{e.jugadores !== 1 ? 'es' : ''}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}

export default Equipos
