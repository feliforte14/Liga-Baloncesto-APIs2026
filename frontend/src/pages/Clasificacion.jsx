import { useEffect, useState } from 'react'
import PageLayout from '../components/PageLayout'
import CategoryTabs from '../components/CategoryTabs'
import TemporadaSelector from '../components/TemporadaSelector'
import { useTemporadas } from '../hooks/useTemporadas'
import api from '../services/api'
import { CATEGORIAS } from '../constants'

function Clasificacion() {
  const { temporadas, activa } = useTemporadas()
  const [temporadaSel, setTemporadaSel] = useState(null)
  const [clasificacion, setClasificacion] = useState({})
  const [categoria, setCategoria] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (activa && !temporadaSel) setTemporadaSel(activa)
  }, [activa])

  useEffect(() => {
    if (!temporadaSel) return
    setCargando(true)
    setError(null)
    api.get(`/clasificacion?temporada=${temporadaSel._id}`)
      .then(r => {
        const data = r.data.clasificacion
        setClasificacion(data)
        const primera = CATEGORIAS.find(c => data[c]?.length > 0)
        setCategoria(primera || '')
      })
      .catch(() => setError('No se pudo cargar la clasificación.'))
      .finally(() => setCargando(false))
  }, [temporadaSel])

  const categoriasDisponibles = CATEGORIAS.filter(c => clasificacion[c]?.length > 0)
  const filas = clasificacion[categoria] || []

  return (
    <PageLayout>
      <div className="container">
        <div className="page-header">
          <h2 className="page-title" style={{ marginBottom: 0 }}>Tabla de Clasificación</h2>
          <TemporadaSelector temporadas={temporadas} seleccionada={temporadaSel} onChange={setTemporadaSel} />
        </div>

        {cargando ? (
          <p className="empty">Cargando...</p>
        ) : error ? (
          <p className="empty" style={{ color: 'var(--accent)' }}>{error}</p>
        ) : categoriasDisponibles.length === 0 ? (
          <p className="empty">No hay datos de clasificación para esta temporada.</p>
        ) : (
          <>
            <CategoryTabs categorias={categoriasDisponibles} activa={categoria} onChange={setCategoria} />

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="table-wrap">
                <table className="tabla-clasificacion">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Equipo</th>
                      <th>PJ</th>
                      <th>PG</th>
                      <th className="col-pe">PE</th>
                      <th>PP</th>
                      <th className="col-tf">TF</th>
                      <th className="col-tc">TC</th>
                      <th>DT</th>
                      <th>Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filas.map(fila => (
                      <tr key={fila._id}>
                        <td className={fila.posicion <= 3 ? `pos-${fila.posicion}` : ''}>{fila.posicion}</td>
                        <td><strong>{fila.equipo}</strong></td>
                        <td>{fila.PJ}</td>
                        <td>{fila.PG}</td>
                        <td className="col-pe">{fila.PE}</td>
                        <td>{fila.PP}</td>
                        <td className="col-tf">{fila.TF}</td>
                        <td className="col-tc">{fila.TC}</td>
                        <td>{fila.DT > 0 ? `+${fila.DT}` : fila.DT}</td>
                        <td><strong style={{ color: '#f97316' }}>{fila.Pts}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '1rem' }}>
              PJ: Partidos Jugados · PG: Ganados · PE: Empatados · PP: Perdidos ·
              TF: Tantos a Favor · TC: Tantos en Contra · DT: Diferencia · Pts: Puntos
            </div>
          </>
        )}
      </div>
    </PageLayout>
  )
}

export default Clasificacion
