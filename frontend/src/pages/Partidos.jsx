import { useEffect, useState } from 'react'
import PageLayout from '../components/PageLayout'
import CategoryTabs from '../components/CategoryTabs'
import TemporadaSelector from '../components/TemporadaSelector'
import { useTemporadas } from '../hooks/useTemporadas'
import api from '../services/api'
import { CATEGORIAS } from '../constants'

const ESTADOS = ['', 'programado', 'jugado']

function Partidos() {
  const { temporadas, activa } = useTemporadas()
  const [temporadaSel, setTemporadaSel] = useState(null)
  const [partidos, setPartidos] = useState([])
  const [categoria, setCategoria] = useState('')
  const [estado, setEstado] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (activa && !temporadaSel) setTemporadaSel(activa)
  }, [activa])

  useEffect(() => {
    if (!temporadaSel) return
    setCargando(true)
    setError(null)
    api.get(`/partidos?temporada=${temporadaSel._id}`)
      .then(r => {
        const todos = r.data.partidos
        setPartidos(todos)
        const primera = CATEGORIAS.find(c => todos.some(p => p.categoria === c))
        if (primera && !categoria) setCategoria(primera)
      })
      .catch(() => setError('No se pudieron cargar los partidos.'))
      .finally(() => setCargando(false))
  }, [temporadaSel])

  const categoriasDisponibles = CATEGORIAS.filter(c =>
    partidos.some(p => p.categoria === c)
  )

  const filtrados = partidos
    .filter(p => !categoria || p.categoria === categoria)
    .filter(p => !estado || p.estado === estado)

  const jugados = filtrados.filter(p => p.estado === 'jugado')
  const pendientes = filtrados.filter(p => p.estado === 'programado')
  const mostrarSecciones = estado === ''

  return (
    <PageLayout>
      <div className="container">
        <div className="page-header">
          <h2 className="page-title" style={{ marginBottom: 0 }}>Partidos</h2>
          <TemporadaSelector temporadas={temporadas} seleccionada={temporadaSel} onChange={t => { setTemporadaSel(t); setEstado(''); setCategoria('') }} />
        </div>

        {cargando ? (
          <p className="empty">Cargando...</p>
        ) : error ? (
          <p className="empty" style={{ color: 'var(--accent)' }}>{error}</p>
        ) : (
          <>
            <CategoryTabs
              categorias={categoriasDisponibles}
              activa={categoria}
              onChange={c => { setCategoria(c); setEstado('') }}
            />

            <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              {ESTADOS.map(e => (
                <button key={e} onClick={() => setEstado(e)}
                  className={`btn btn-sm ${estado === e ? 'btn-primary' : 'btn-secondary'}`}>
                  {e === '' ? 'Todos' : e.charAt(0).toUpperCase() + e.slice(1)}
                  {e === '' && <span style={{ marginLeft: '0.35rem', color: 'var(--text-muted)', fontWeight: 400 }}>({filtrados.length})</span>}
                </button>
              ))}
            </div>

            {filtrados.length === 0 ? (
              <p className="empty">No hay partidos para mostrar.</p>
            ) : mostrarSecciones ? (
              <>
                {pendientes.length > 0 && (
                  <div style={{ marginBottom: '2rem' }}>
                    <h3 className="section-label">Próximos</h3>
                    <PartidosTabla partidos={pendientes} />
                  </div>
                )}
                {jugados.length > 0 && (
                  <div>
                    <h3 className="section-label">Resultados</h3>
                    <PartidosTabla partidos={[...jugados].reverse()} />
                  </div>
                )}
              </>
            ) : (
              <PartidosTabla partidos={filtrados} />
            )}
          </>
        )}
      </div>
    </PageLayout>
  )
}

function PartidosTabla({ partidos }) {
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="table-wrap">
        <table className="tabla-partidos">
          <thead>
            <tr>
              <th>Fecha</th>
              <th className="col-horario">Horario</th>
              <th>Categoría</th>
              <th>Local</th>
              <th style={{ textAlign: 'center' }}>Resultado</th>
              <th>Visitante</th>
              <th className="col-lugar">Lugar</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {partidos.map(p => {
              const jugado = p.estado === 'jugado'
              return (
                <tr key={p._id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(p.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}</td>
                  <td className="col-horario" style={{ color: 'var(--text-muted)' }}>{p.horario}</td>
                  <td><span className="badge badge-programado">{p.categoria}</span></td>
                  <td><strong>{p.equipoLocal?.nombre}</strong></td>
                  <td style={{ textAlign: 'center' }}>
                    {jugado && p.resultado ? (
                      <span className="resultado-badge">
                        {p.resultado.puntosLocal} – {p.resultado.puntosVisitante}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>vs</span>
                    )}
                  </td>
                  <td><strong>{p.equipoVisitante?.nombre}</strong></td>
                  <td className="col-lugar" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{p.lugar}</td>
                  <td><span className={`badge badge-${p.estado}`}>{p.estado}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Partidos
