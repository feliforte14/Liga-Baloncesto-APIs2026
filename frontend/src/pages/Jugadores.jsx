import { useEffect, useState } from 'react'
import PageLayout from '../components/PageLayout'
import CategoryTabs from '../components/CategoryTabs'
import TemporadaSelector from '../components/TemporadaSelector'
import { useTemporadas } from '../hooks/useTemporadas'
import api from '../services/api'
import { CATEGORIAS } from '../constants'

const POR_PAGINA = 15

function Jugadores() {
  const { temporadas, activa } = useTemporadas()
  const [temporadaSel, setTemporadaSel] = useState(null)
  const [jugadores, setJugadores] = useState([])
  const [equipos, setEquipos] = useState([])
  const [categoria, setCategoria] = useState('')
  const [filtroEquipo, setFiltroEquipo] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (activa && !temporadaSel) setTemporadaSel(activa)
  }, [activa])

  useEffect(() => {
    if (!temporadaSel) return
    setCargando(true)
    setError(null)
    Promise.all([
      api.get(`/jugadores?temporada=${temporadaSel._id}`),
      api.get(`/equipos?temporada=${temporadaSel._id}`)
    ])
      .then(([rJ, rE]) => {
        const jug = rJ.data.jugadores
        const eqs = rE.data.equipos
        setJugadores(jug)
        setEquipos(eqs)
        const primera = CATEGORIAS.find(c => jug.some(j => j.categoria === c))
        setCategoria(primera || '')
        setFiltroEquipo('')
        setPagina(1)
      })
      .catch(() => setError('No se pudieron cargar los jugadores.'))
      .finally(() => setCargando(false))
  }, [temporadaSel])

  const categoriasDisponibles = CATEGORIAS.filter(c => jugadores.some(j => j.categoria === c))

  const cambiarCategoria = (c) => { setCategoria(c); setFiltroEquipo(''); setBusqueda(''); setPagina(1) }
  const cambiarEquipo = (id) => { setFiltroEquipo(id); setPagina(1) }

  // Equipos que tienen jugadores en esta categoría (equipos ya no tienen campo categoria)
  const equiposDeCat = equipos.filter(e =>
    jugadores.some(j => j.categoria === categoria && (j.equipo?._id || j.equipo) === e._id)
  )

  const jugadoresFiltrados = jugadores
    .filter(j => j.categoria === categoria)
    .filter(j => !filtroEquipo || (j.equipo?._id || j.equipo) === filtroEquipo)
    .filter(j => !busqueda || `${j.nombre} ${j.apellido}`.toLowerCase().includes(busqueda.toLowerCase()))

  const totalPaginas = Math.ceil(jugadoresFiltrados.length / POR_PAGINA)
  const jugadoresPagina = jugadoresFiltrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <PageLayout>
      <div className="container">
        <div className="page-header">
          <h2 className="page-title" style={{ marginBottom: 0 }}>Jugadores</h2>
          <TemporadaSelector temporadas={temporadas} seleccionada={temporadaSel} onChange={t => setTemporadaSel(t)} />
        </div>

        {cargando ? (
          <p className="empty">Cargando...</p>
        ) : error ? (
          <p className="empty" style={{ color: 'var(--accent)' }}>{error}</p>
        ) : categoriasDisponibles.length === 0 ? (
          <p className="empty">No hay jugadores registrados.</p>
        ) : (
          <>
            <CategoryTabs categorias={categoriasDisponibles} activa={categoria} onChange={cambiarCategoria} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <input
                type="text"
                placeholder="Buscar por nombre o apellido..."
                value={busqueda}
                onChange={e => { setBusqueda(e.target.value); setPagina(1) }}
                style={{ maxWidth: '360px' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Equipo:</span>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <button onClick={() => cambiarEquipo('')} className={`btn btn-sm ${filtroEquipo === '' ? 'btn-primary' : 'btn-secondary'}`}>
                    Todos
                  </button>
                  {equiposDeCat.map(eq => (
                    <button key={eq._id} onClick={() => cambiarEquipo(eq._id)}
                      className={`btn btn-sm ${filtroEquipo === eq._id ? 'btn-primary' : 'btn-secondary'}`}>
                      {eq.nombre}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {jugadoresFiltrados.length === 0 ? (
              <p className="empty">No hay jugadores para mostrar.</p>
            ) : (
              <>
                {(busqueda || filtroEquipo) && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                    {jugadoresFiltrados.length} resultado{jugadoresFiltrados.length !== 1 ? 's' : ''}
                    {busqueda && <> para "<strong>{busqueda}</strong>"</>}
                  </div>
                )}
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Apellido</th>
                        <th>Nombre</th>
                        <th>Equipo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jugadoresPagina.map((j, i) => (
                        <tr key={j._id}>
                          <td style={{ color: 'var(--text-muted)', width: '2.5rem' }}>
                            {(pagina - 1) * POR_PAGINA + i + 1}
                          </td>
                          <td><strong>{j.apellido}</strong></td>
                          <td>{j.nombre}</td>
                          <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            {j.equipo?.nombre || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>

                {totalPaginas > 1 && (
                  <div className="pagination">
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1}>
                      ← Anterior
                    </button>
                    <span className="pagination__info">
                      {pagina} / {totalPaginas}
                      <span style={{ color: 'var(--text-muted)', marginLeft: '0.4rem' }}>
                        ({jugadoresFiltrados.length} jugadores)
                      </span>
                    </span>
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas}>
                      Siguiente →
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </PageLayout>
  )
}

export default Jugadores
