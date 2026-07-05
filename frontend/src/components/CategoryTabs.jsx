function CategoryTabs({ categorias, activa, onChange }) {
  return (
    <div className="category-tabs">
      {categorias.map(c => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`category-tab ${activa === c ? 'category-tab--active' : ''}`}
        >
          {c}
        </button>
      ))}
    </div>
  )
}

export default CategoryTabs
