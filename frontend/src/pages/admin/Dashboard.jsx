import { useEffect, useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import api from '../../services/api'
import { useToast, ToastContainer } from '../../components/Toast'
import { useTemporadas } from '../../hooks/useTemporadas'
import { CATEGORIAS } from '../../constants'

// ── Stats overview ────────────────────────────────────────────────────────────
function TabResumen({ temporadaId }) {
  const [stats, setStats] = useState(null)
  const [recientes, setRecientes] = useState([])
  const [proximos, setProximos] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!temporadaId) return
    setStats(null)
    setError('')
    Promise.all([
      api.get('/equipos'),
      api.get('/jugadores'),
      api.get(`/partidos?temporada=${temporadaId}`),
      api.get(`/clasificacion?temporada=${temporadaId}`),
    ]).then(([eqs, jugs, parts, clasif]) => {
      const partidos = parts.data.partidos
      const jugados = partidos.filter(p => p.estado === 'jugado')
      const programados = partidos.filter(p => p.estado === 'programado')
      const clasifData = clasif.data.clasificacion
      const cats = CATEGORIAS.filter(c => clasifData[c]?.length > 0)

      setStats({
        equipos: eqs.data.equipos.length,
        jugadores: jugs.data.jugadores.length,
        total: partidos.length,
        jugados: jugados.length,
        programados: programados.length,
        categorias: cats.length,
      })

      setRecientes([...jugados].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 5))
      setProximos([...programados].sort((a, b) => new Date(a.fecha) - new Date(b.fecha)).slice(0, 5))
    }).catch(() => setError('No se pudieron cargar los datos del resumen'))
  }, [temporadaId])

  if (error) return <p className="error-msg">{error}</p>
  if (!stats) return <p className="empty">Cargando...</p>

  return (
    <div>
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Equipos',           val: stats.equipos,     color: 'var(--navy)' },
          { label: 'Jugadores',         val: stats.jugadores,   color: 'var(--navy)' },
          { label: 'Pendientes',        val: stats.programados, color: '#f97316' },
          { label: 'Jugados',           val: stats.jugados,     color: 'var(--green)' },
          { label: 'Categorías activas',val: stats.categorias,  color: 'var(--navy)' },
          { label: 'Total partidos',    val: stats.total,       color: 'var(--navy)' },
        ].map(({ label, val, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-card__value" style={{ color }}>{val}</div>
            <div className="stat-card__label">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Últimos resultados */}
        <div className="card">
          <h3>Últimos resultados</h3>
          {recientes.length === 0 ? <p className="empty">Sin partidos jugados</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {recientes.map(p => (
                <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      {p.equipoLocal?.nombre} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>vs</span> {p.equipoVisitante?.nombre}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      {new Date(p.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}
                      {' · '}<span className="badge badge-programado" style={{ fontSize: '0.6rem' }}>{p.categoria}</span>
                    </div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--green)', whiteSpace: 'nowrap' }}>
                    {p.resultado?.puntosLocal ?? '?'} — {p.resultado?.puntosVisitante ?? '?'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Próximos partidos */}
        <div className="card">
          <h3>Próximos partidos</h3>
          {proximos.length === 0 ? <p className="empty">Sin partidos programados</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {proximos.map(p => (
                <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      {p.equipoLocal?.nombre} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>vs</span> {p.equipoVisitante?.nombre}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      {p.lugar}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {new Date(p.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{p.horario}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Equipos ──────────────────────────────────────────────────────────────────
function TabEquipos({ toast }) {
  const [equipos, setEquipos] = useState([])
  const [nombre, setNombre] = useState('')
  const [entrenador, setEntrenador] = useState('')
  const [editando, setEditando] = useState(null)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cargar = () => {
    api.get('/equipos').then(r => setEquipos(r.data.equipos)).catch(() => toast.error('No se pudieron cargar los equipos'))
  }

  useEffect(() => { cargar() }, [])

  const guardar = async (e) => {
    e.preventDefault()
    setError('')
    if (nombre.trim().length < 3) {
      setError('El nombre del equipo debe tener al menos 3 caracteres')
      return
    }
    if (entrenador.trim().length < 3) {
      setError('El nombre del entrenador debe tener al menos 3 caracteres')
      return
    }
    setGuardando(true)
    try {
      if (editando) {
        await api.put(`/equipos/${editando}`, { nombre, entrenador })
        setEditando(null)
        toast.success('Equipo actualizado correctamente')
      } else {
        await api.post('/equipos', { nombre, entrenador })
        toast.success('Equipo creado correctamente')
      }
      setNombre(''); setEntrenador('')
      cargar()
    } catch (err) {
      setError(err.response?.data?.mensaje || err.response?.data?.errores?.[0]?.msg || 'Error al guardar el equipo')
    } finally {
      setGuardando(false)
    }
  }

  const editar = (eq) => {
    setEditando(eq._id); setNombre(eq.nombre); setEntrenador(eq.entrenador); setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelarEdicion = () => {
    setEditando(null); setNombre(''); setEntrenador(''); setError('')
  }

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar equipo? Los jugadores quedarán sin equipo asignado.')) return
    try {
      await api.delete(`/equipos/${id}`)
      toast.success('Equipo eliminado')
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al eliminar el equipo')
    }
  }

  return (
    <div className="grid-2">
      <div>
        <div className="card">
          <h3>{editando ? 'Editar Equipo' : 'Nuevo Equipo'}</h3>
          <form onSubmit={guardar}>
            <div className="form-group">
              <label>Nombre</label>
              <input value={nombre} onChange={e => setNombre(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Entrenador</label>
              <input value={entrenador} onChange={e => setEntrenador(e.target.value)} required />
            </div>
            {error && <div className="error-msg">{error}</div>}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : editando ? 'Actualizar' : 'Guardar'}</button>
              {editando && (
                <button type="button" className="btn btn-secondary" onClick={cancelarEdicion}>Cancelar</button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div>
        <div className="card">
          <h3>Equipos ({equipos.length})</h3>
          {equipos.length === 0 ? <p className="empty">Sin equipos</p> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Nombre</th><th>Entrenador</th><th>Jugadores</th><th></th></tr>
                </thead>
                <tbody>
                  {equipos.map(eq => (
                    <tr key={eq._id}>
                      <td><strong>{eq.nombre}</strong></td>
                      <td>{eq.entrenador}</td>
                      <td>{eq.jugadores ?? 0}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => editar(eq)}>Editar</button>
                          <button className="btn btn-danger btn-sm" onClick={() => eliminar(eq._id)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Jugadores ─────────────────────────────────────────────────────────────────
function TabJugadores({ toast, temporadaId }) {
  const [jugadores, setJugadores] = useState([])
  const [equipos, setEquipos] = useState([])
  const [form, setForm] = useState({ nombre: '', apellido: '', categoria: 'Sub-12', equipo: '' })
  const [editando, setEditando] = useState(null)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [filtroCat, setFiltroCat] = useState('')
  const [filtroEquipo, setFiltroEquipo] = useState('')

  const cargar = () => {
    api.get('/jugadores').then(r => setJugadores(r.data.jugadores)).catch(() => toast.error('No se pudieron cargar los jugadores'))
    api.get('/equipos').then(r => setEquipos(r.data.equipos)).catch(() => {})
  }

  useEffect(() => { cargar() }, [])

  const categoriasDisponibles = CATEGORIAS.filter(c =>
    jugadores.some(j => j.categoria === c && (!filtroEquipo || (j.equipo?._id || j.equipo) === filtroEquipo))
  )
  const equiposDisponibles = equipos.filter(eq =>
    jugadores.some(j => (j.equipo?._id || j.equipo) === eq._id && (!filtroCat || j.categoria === filtroCat))
  )

  useEffect(() => {
    if (filtroCat && !categoriasDisponibles.includes(filtroCat)) setFiltroCat('')
  }, [filtroEquipo, jugadores])

  useEffect(() => {
    if (filtroEquipo && !equiposDisponibles.some(eq => eq._id === filtroEquipo)) setFiltroEquipo('')
  }, [filtroCat, jugadores])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const guardar = async (e) => {
    e.preventDefault()
    setError('')
    if (form.nombre.trim().length < 2) {
      setError('El nombre debe tener al menos 2 caracteres')
      return
    }
    if (form.apellido.trim().length < 2) {
      setError('El apellido debe tener al menos 2 caracteres')
      return
    }
    if (!form.equipo) {
      setError('Debe seleccionar un equipo')
      return
    }
    setGuardando(true)
    try {
      if (editando) {
        await api.put(`/jugadores/${editando}`, form)
        setEditando(null)
        toast.success('Jugador actualizado correctamente')
      } else {
        await api.post('/jugadores', form)
        toast.success('Jugador creado correctamente')
      }
      setForm({ nombre: '', apellido: '', categoria: 'Sub-12', equipo: '' })
      cargar()
    } catch (err) {
      setError(err.response?.data?.mensaje || err.response?.data?.errores?.[0]?.msg || 'Error al guardar el jugador')
    } finally {
      setGuardando(false)
    }
  }

  const editar = (j) => {
    setEditando(j._id)
    setForm({ nombre: j.nombre, apellido: j.apellido, categoria: j.categoria, equipo: j.equipo?._id || j.equipo || '' })
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar jugador?')) return
    try {
      await api.delete(`/jugadores/${id}`)
      toast.success('Jugador eliminado')
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al eliminar el jugador')
    }
  }

  return (
    <div className="grid-2">
      <div>
        <div className="card">
          <h3>{editando ? 'Editar Jugador' : 'Nuevo Jugador'}</h3>
          <form onSubmit={guardar}>
            <div className="form-row">
              <div className="form-group">
                <label>Nombre</label>
                <input value={form.nombre} onChange={e => set('nombre', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Apellido</label>
                <input value={form.apellido} onChange={e => set('apellido', e.target.value)} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Categoría</label>
                <select value={form.categoria} onChange={e => set('categoria', e.target.value)}>
                  {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Equipo</label>
                <select value={form.equipo} onChange={e => set('equipo', e.target.value)} required>
                  <option value="">Seleccionar equipo</option>
                  {equipos.map(eq => <option key={eq._id} value={eq._id}>{eq.nombre}</option>)}
                </select>
              </div>
            </div>
            {error && <div className="error-msg">{error}</div>}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : editando ? 'Actualizar' : 'Guardar'}</button>
              {editando && (
                <button type="button" className="btn btn-secondary"
                  onClick={() => { setEditando(null); setForm({ nombre: '', apellido: '', categoria: 'Sub-12', equipo: '' }); setError('') }}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div>
        <div className="card">
          {/* Filtros */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              placeholder="Buscar jugador..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              style={{ flex: '1', minWidth: '140px' }}
            />
            <select value={filtroCat} onChange={e => setFiltroCat(e.target.value)} style={{ width: 'auto' }}>
              <option value="">Todas las cat.</option>
              {categoriasDisponibles.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filtroEquipo} onChange={e => setFiltroEquipo(e.target.value)} style={{ width: 'auto' }}>
              <option value="">Todos los equipos</option>
              {equiposDisponibles.map(eq => <option key={eq._id} value={eq._id}>{eq.nombre}</option>)}
            </select>
            {(busqueda || filtroCat || filtroEquipo) && (
              <button className="btn btn-secondary btn-sm" onClick={() => { setBusqueda(''); setFiltroCat(''); setFiltroEquipo('') }}>
                Limpiar
              </button>
            )}
          </div>

          {(() => {
            const term = busqueda.toLowerCase()
            const filtrados = jugadores.filter(j => {
              const nombreCompleto = `${j.nombre} ${j.apellido}`.toLowerCase()
              const matchBusqueda = !term || nombreCompleto.includes(term) || j.apellido.toLowerCase().includes(term)
              const matchCat = !filtroCat || j.categoria === filtroCat
              const matchEquipo = !filtroEquipo || (j.equipo?._id || j.equipo) === filtroEquipo
              return matchBusqueda && matchCat && matchEquipo
            })

            return (
              <>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {filtrados.length} de {jugadores.length} jugadores
                </div>
                {filtrados.length === 0 ? <p className="empty">Sin resultados</p> : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr><th>Jugador</th><th>Categoría</th><th>Equipo</th><th></th></tr>
                      </thead>
                      <tbody>
                        {filtrados.map(j => (
                          <tr key={j._id}>
                            <td><strong>{j.apellido}</strong>, {j.nombre}</td>
                            <td><span className="badge badge-programado">{j.categoria}</span></td>
                            <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{j.equipo?.nombre || '—'}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.4rem' }}>
                                <button className="btn btn-secondary btn-sm" onClick={() => editar(j)}>Editar</button>
                                <button className="btn btn-danger btn-sm" onClick={() => eliminar(j._id)}>Eliminar</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )
          })()}
        </div>
      </div>
    </div>
  )
}

// ── Partidos ──────────────────────────────────────────────────────────────────
function TabPartidos({ toast, temporadaId }) {
  const [partidos, setPartidos] = useState([])
  const [equipos, setEquipos] = useState([])
  const [jugadores, setJugadores] = useState([])
  const [categoriaForm, setCategoriaForm] = useState('Sub-12')
  const [filtroTabla, setFiltroTabla] = useState('')
  const [editandoPartido, setEditandoPartido] = useState(null)
  const [form, setForm] = useState({ equipoLocal: '', equipoVisitante: '', fecha: '', horario: '', lugar: '' })
  const [resultado, setResultado] = useState({ id: null, puntosLocal: '', puntosVisitante: '', nombreLocal: '', nombreVisitante: '' })
  const [errorForm, setErrorForm] = useState('')
  const [errorResultado, setErrorResultado] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cargar = () => {
    const q = temporadaId ? `?temporada=${temporadaId}` : ''
    api.get(`/partidos${q}`).then(r => setPartidos(r.data.partidos)).catch(() => toast.error('No se pudieron cargar los partidos'))
    api.get('/equipos').then(r => setEquipos(r.data.equipos)).catch(() => {})
    api.get('/jugadores').then(r => setJugadores(r.data.jugadores)).catch(() => {})
  }

  useEffect(() => { cargar() }, [temporadaId])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const cambiarCategoriaForm = (cat) => {
    setCategoriaForm(cat)
    setForm(f => ({ ...f, equipoLocal: '', equipoVisitante: '' }))
  }

  const equiposPorCategoria = equipos.filter(eq =>
    jugadores.some(j => (j.equipo?._id || j.equipo) === eq._id && j.categoria === categoriaForm)
  )

  const guardarPartido = async (e) => {
    e.preventDefault()
    setErrorForm('')
    if (!/^\d{2}:\d{2}$/.test(form.horario)) {
      setErrorForm('El horario debe tener formato HH:MM (ej: 18:00)')
      return
    }
    if (form.lugar.trim().length < 3) {
      setErrorForm('El lugar debe tener al menos 3 caracteres')
      return
    }
    if (!form.equipoLocal || !form.equipoVisitante) {
      setErrorForm('Debe seleccionar ambos equipos')
      return
    }
    setGuardando(true)
    try {
      const payload = { ...form, categoria: categoriaForm, temporada: temporadaId }
      if (editandoPartido) {
        await api.put(`/partidos/${editandoPartido}`, payload)
        setEditandoPartido(null)
        toast.success('Partido actualizado correctamente')
      } else {
        await api.post('/partidos', payload)
        toast.success('Partido creado correctamente')
      }
      setForm({ equipoLocal: '', equipoVisitante: '', fecha: '', horario: '', lugar: '' })
      cargar()
    } catch (err) {
      setErrorForm(err.response?.data?.mensaje || err.response?.data?.errores?.[0]?.msg || 'Error al guardar el partido')
    } finally {
      setGuardando(false)
    }
  }

  const editarPartido = (p) => {
    setCategoriaForm(p.categoria || 'Sub-12')
    setEditandoPartido(p._id)
    setForm({
      equipoLocal: p.equipoLocal?._id || p.equipoLocal,
      equipoVisitante: p.equipoVisitante?._id || p.equipoVisitante,
      fecha: p.fecha?.slice(0, 10) || '',
      horario: p.horario,
      lugar: p.lugar
    })
    setErrorForm('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelarEdicionPartido = () => {
    setEditandoPartido(null)
    setForm({ equipoLocal: '', equipoVisitante: '', fecha: '', horario: '', lugar: '' })
    setErrorForm('')
  }

  const cargarResultado = async (e) => {
    e.preventDefault()
    setErrorResultado('')
    const esModificacion = resultado.esModificacion
    const confirmar = esModificacion
      ? confirm(`¿Modificar el resultado de ${resultado.nombreLocal} vs ${resultado.nombreVisitante}? Esto afectará la clasificación.`)
      : confirm(`¿Confirmar resultado ${resultado.puntosLocal} - ${resultado.puntosVisitante}?`)
    if (!confirmar) return
    try {
      await api.put(`/partidos/${resultado.id}/resultado`, {
        puntosLocal: Number(resultado.puntosLocal),
        puntosVisitante: Number(resultado.puntosVisitante)
      })
      toast.success(esModificacion ? 'Resultado modificado correctamente' : 'Resultado cargado correctamente')
      setResultado({ id: null, puntosLocal: '', puntosVisitante: '', nombreLocal: '', nombreVisitante: '', esModificacion: false })
      cargar()
    } catch (err) {
      setErrorResultado(err.response?.data?.mensaje || 'Error al cargar el resultado')
    }
  }

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar partido?')) return
    try {
      await api.delete(`/partidos/${id}`)
      toast.success('Partido eliminado')
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al eliminar el partido')
    }
  }

  const [filtroEstado, setFiltroEstado] = useState('')

  const partidosFiltrados = partidos
    .filter(p => !filtroTabla || p.categoria === filtroTabla)
    .filter(p => !filtroEstado || p.estado === filtroEstado)

  const ESTADOS_FILTRO = [
    { value: 'programado', label: 'Pendientes' },
    { value: 'jugado', label: 'Jugados' }
  ]
  const estadosDisponibles = ESTADOS_FILTRO.filter(({ value }) =>
    partidos.some(p => p.estado === value && (!filtroTabla || p.categoria === filtroTabla))
  )
  const categoriasDisponiblesPartidos = CATEGORIAS.filter(c =>
    partidos.some(p => p.categoria === c && (!filtroEstado || p.estado === filtroEstado))
  )

  useEffect(() => {
    if (filtroEstado && !estadosDisponibles.some(e => e.value === filtroEstado)) setFiltroEstado('')
  }, [filtroTabla, partidos])

  useEffect(() => {
    if (filtroTabla && !categoriasDisponiblesPartidos.includes(filtroTabla)) setFiltroTabla('')
  }, [filtroEstado, partidos])

  return (
    <>
      <div className="grid-2">
        <div className="card">
          <h3>{editandoPartido ? 'Editar Partido' : 'Nuevo Partido'}</h3>
          <form onSubmit={guardarPartido}>
            <div className="form-group">
              <label>Categoría</label>
              <select value={categoriaForm} onChange={e => cambiarCategoriaForm(e.target.value)}>
                {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Equipo Local</label>
              <select value={form.equipoLocal} onChange={e => set('equipoLocal', e.target.value)} required>
                <option value="">Seleccionar</option>
                {equiposPorCategoria.map(eq => <option key={eq._id} value={eq._id}>{eq.nombre}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Equipo Visitante</label>
              <select value={form.equipoVisitante} onChange={e => set('equipoVisitante', e.target.value)} required>
                <option value="">Seleccionar</option>
                {equiposPorCategoria
                  .filter(eq => eq._id !== form.equipoLocal)
                  .map(eq => <option key={eq._id} value={eq._id}>{eq.nombre}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Fecha</label>
                <input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Horario</label>
                <input type="time" value={form.horario} onChange={e => set('horario', e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label>Lugar</label>
              <input value={form.lugar} onChange={e => set('lugar', e.target.value)} required />
            </div>
            {errorForm && <div className="error-msg">{errorForm}</div>}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : editandoPartido ? 'Actualizar' : 'Crear Partido'}</button>
              {editandoPartido && (
                <button type="button" className="btn btn-secondary" onClick={cancelarEdicionPartido}>Cancelar</button>
              )}
            </div>
          </form>
        </div>

        {resultado.id && (
          <div className="card">
            <h3>{resultado.esModificacion ? 'Modificar Resultado' : 'Cargar Resultado'}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              <strong style={{ color: 'var(--text-primary)' }}>{resultado.nombreLocal}</strong>
              {' vs '}
              <strong style={{ color: 'var(--text-primary)' }}>{resultado.nombreVisitante}</strong>
            </p>
            <form onSubmit={cargarResultado}>
              <div className="form-row">
                <div className="form-group">
                  <label>{resultado.nombreLocal}</label>
                  <input type="number" min="0" value={resultado.puntosLocal}
                    onChange={e => setResultado(r => ({ ...r, puntosLocal: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>{resultado.nombreVisitante}</label>
                  <input type="number" min="0" value={resultado.puntosVisitante}
                    onChange={e => setResultado(r => ({ ...r, puntosVisitante: e.target.value }))} required />
                </div>
              </div>
              {errorResultado && <div className="error-msg">{errorResultado}</div>}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-success">
                  {resultado.esModificacion ? 'Guardar cambios' : 'Confirmar resultado'}
                </button>
                <button type="button" className="btn btn-secondary"
                  onClick={() => { setResultado({ id: null, puntosLocal: '', puntosVisitante: '', nombreLocal: '', nombreVisitante: '', esModificacion: false }); setErrorResultado('') }}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>Partidos ({partidosFiltrados.length})</h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select
              value={filtroEstado}
              onChange={e => setFiltroEstado(e.target.value)}
              style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.85rem' }}
            >
              <option value="">Todos los estados</option>
              {estadosDisponibles.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
            <select
              value={filtroTabla}
              onChange={e => setFiltroTabla(e.target.value)}
              style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.85rem' }}
            >
              <option value="">Todas las categorías</option>
              {categoriasDisponiblesPartidos.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        {partidosFiltrados.length === 0 ? <p className="empty">Sin partidos</p> : (
          <div className="partido-list">
            {partidosFiltrados.map(p => {
              const jugado = p.estado === 'jugado'
              return (
                <div key={p._id} className="partido-row">
                  <div className="partido-row__left">
                    <div className="partido-row__date">
                      {new Date(p.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}
                      <span>{p.horario}</span>
                    </div>
                    <div className="partido-row__tags">
                      <span className={`badge badge-${p.estado}`}>{p.estado}</span>
                      <span className="badge badge-programado">{p.categoria}</span>
                    </div>
                  </div>

                  <div className="partido-row__center">
                    <span className="partido-row__team">{p.equipoLocal?.nombre}</span>
                    <span className="partido-row__score">
                      {jugado
                        ? <><strong style={{ color: 'var(--green)' }}>{p.resultado.puntosLocal}</strong><span style={{ color: 'var(--text-muted)', margin: '0 4px' }}>–</span><strong style={{ color: 'var(--green)' }}>{p.resultado.puntosVisitante}</strong></>
                        : <span style={{ color: 'var(--border-strong)', fontWeight: 400 }}>vs</span>}
                    </span>
                    <span className="partido-row__team partido-row__team--right">{p.equipoVisitante?.nombre}</span>
                    <span className="partido-row__lugar">{p.lugar}</span>
                  </div>

                  <div className="partido-row__actions">
                    {p.estado === 'programado' && (
                      <button className="btn btn-success btn-sm"
                        onClick={() => setResultado({ id: p._id, puntosLocal: '', puntosVisitante: '', nombreLocal: p.equipoLocal?.nombre, nombreVisitante: p.equipoVisitante?.nombre, esModificacion: false })}>
                        + Resultado
                      </button>
                    )}
                    {p.estado === 'jugado' && (
                      <button className="btn btn-success btn-sm"
                        onClick={() => setResultado({ id: p._id, puntosLocal: p.resultado.puntosLocal, puntosVisitante: p.resultado.puntosVisitante, nombreLocal: p.equipoLocal?.nombre, nombreVisitante: p.equipoVisitante?.nombre, esModificacion: true })}>
                        Editar resultado
                      </button>
                    )}
                    <button className="btn btn-secondary btn-sm" onClick={() => editarPartido(p)}>Editar</button>
                    <button className="btn btn-danger btn-sm" onClick={() => eliminar(p._id)}>Eliminar</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}

// ── Temporadas ────────────────────────────────────────────────────────────────
function TabTemporadas({ toast, onTemporadaChange }) {
  const [temporadas, setTemporadas] = useState([])
  const [nombre, setNombre] = useState('')
  const [anio, setAnio] = useState('')
  const [error, setError] = useState('')

  const cargar = () =>
    api.get('/temporadas').then(r => setTemporadas(r.data.temporadas)).catch(() => {})

  useEffect(() => { cargar() }, [])

  const crear = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/temporadas', { nombre, anio: Number(anio) })
      setNombre(''); setAnio('')
      toast.success('Temporada creada correctamente')
      cargar()
    } catch (err) {
      setError(err.response?.data?.mensaje || err.response?.data?.errores?.[0]?.msg || 'Error al crear la temporada')
    }
  }

  const activar = async (id) => {
    try {
      await api.put(`/temporadas/${id}/activar`)
      toast.success('Temporada activada')
      cargar()
      onTemporadaChange()
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al activar la temporada')
    }
  }

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar esta temporada? Los partidos asociados seguirán existiendo.')) return
    try {
      await api.delete(`/temporadas/${id}`)
      toast.success('Temporada eliminada')
      cargar()
      onTemporadaChange()
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al eliminar la temporada')
    }
  }

  return (
    <div className="grid-2">
      <div>
        <div className="card">
          <h3>Nueva Temporada</h3>
          <form onSubmit={crear}>
            <div className="form-group">
              <label>Nombre</label>
              <input placeholder="Temporada 2025" value={nombre} onChange={e => setNombre(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Año</label>
              <input type="number" placeholder="2025" min="2000" max="2100" value={anio} onChange={e => setAnio(e.target.value)} required />
            </div>
            {error && <div className="error-msg">{error}</div>}
            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Crear Temporada</button>
          </form>
        </div>
      </div>

      <div>
        <div className="card">
          <h3>Temporadas</h3>
          {temporadas.length === 0 ? <p className="empty">Sin temporadas</p> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Nombre</th><th>Año</th><th>Estado</th><th></th></tr>
                </thead>
                <tbody>
                  {temporadas.map(t => (
                    <tr key={t._id}>
                      <td><strong>{t.nombre}</strong></td>
                      <td>{t.anio}</td>
                      <td>
                        {t.activa
                          ? <span className="badge badge-jugado">Activa</span>
                          : <span className="badge badge-cancelado">Inactiva</span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          {!t.activa && (
                            <button className="btn btn-success btn-sm" onClick={() => activar(t._id)}>Activar</button>
                          )}
                          {!t.activa && (
                            <button className="btn btn-danger btn-sm" onClick={() => eliminar(t._id)}>Eliminar</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Dashboard principal ───────────────────────────────────────────────────────
const TABS = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'equipos', label: 'Equipos' },
  { id: 'jugadores', label: 'Jugadores' },
  { id: 'partidos', label: 'Partidos' },
  { id: 'temporadas', label: 'Temporadas' },
]

function Dashboard() {
  const [tab, setTab] = useState('resumen')
  const { usuario, logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const { toasts, toast } = useToast()
  const { temporadas, activa, reload: reloadTemporadas } = useTemporadas()
  const [temporadaSel, setTemporadaSel] = useState(null)

  useEffect(() => {
    if (activa && !temporadaSel) setTemporadaSel(activa)
  }, [activa])

  const handleLogout = () => { logout(); navigate('/admin') }

  return (
    <>
      <ToastContainer toasts={toasts} />

      <nav className="navbar admin-navbar">
        <div className="admin-navbar__left">
          <span className="navbar-brand">Liga <span>Admin</span></span>
          <span className="admin-navbar__divider" />
          <span className="admin-navbar__badge">Panel de control</span>
        </div>

        <div className="admin-navbar__right">
          <div className="admin-navbar__separator" />

          <Link to="/" className="admin-navbar__site-link" title="Ver sitio público">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Ver sitio
          </Link>

          <div className="admin-navbar__user">
            <div className="admin-navbar__avatar">{usuario?.charAt(0).toUpperCase()}</div>
            <span className="admin-navbar__username">{usuario}</span>
          </div>

          <button className="admin-navbar__logout" onClick={handleLogout} title="Cerrar sesión">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Salir
          </button>
        </div>
      </nav>

      <div className="container">
        <div className="admin-content-header">
          <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
            {TABS.map(t => (
              <button
                key={t.id}
                className={`tab-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab !== 'temporadas' && temporadas.length > 0 && (
            <div className="admin-temporada">
              <label htmlFor="admin-temp-select" className="admin-temporada__label">Temporada</label>
              <div className="temporada-selector__wrapper">
                <select
                  id="admin-temp-select"
                  className="temporada-select"
                  value={temporadaSel?._id || ''}
                  onChange={e => {
                    const t = temporadas.find(t => t._id === e.target.value)
                    if (t) setTemporadaSel(t)
                  }}
                >
                  {temporadas.map(t => (
                    <option key={t._id} value={t._id}>
                      {t.nombre}{t.activa ? ' (activa)' : ''}
                    </option>
                  ))}
                </select>
                <span className="temporada-select__arrow" aria-hidden="true">▾</span>
              </div>
            </div>
          )}
        </div>

        {tab === 'resumen'    && <TabResumen temporadaId={temporadaSel?._id} />}
        {tab === 'equipos'    && <TabEquipos toast={toast} temporadaId={temporadaSel?._id} />}
        {tab === 'jugadores'  && <TabJugadores toast={toast} temporadaId={temporadaSel?._id} />}
        {tab === 'partidos'   && <TabPartidos toast={toast} temporadaId={temporadaSel?._id} />}
        {tab === 'temporadas' && <TabTemporadas toast={toast} onTemporadaChange={() => { reloadTemporadas?.(); }} />}
      </div>
    </>
  )
}

export default Dashboard
