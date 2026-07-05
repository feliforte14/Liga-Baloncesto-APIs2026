function TemporadaSelector({ temporadas, seleccionada, onChange }) {
  if (!temporadas.length) return null

  const handleChange = (e) => {
    const t = temporadas.find(t => t._id === e.target.value)
    if (t) onChange(t)
  }

  return (
    <div className="temporada-selector">
      <label className="temporada-selector__label" htmlFor="temporada-select">
        Temporada
      </label>
      <div className="temporada-selector__wrapper">
        <select
          id="temporada-select"
          className="temporada-select"
          value={seleccionada?._id || ''}
          onChange={handleChange}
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
  )
}

export default TemporadaSelector
