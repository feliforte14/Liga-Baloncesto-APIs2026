import { useState } from 'react'
import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/clasificacion', label: 'Clasificación' },
  { to: '/partidos', label: 'Partidos' },
  { to: '/equipos', label: 'Equipos' },
  { to: '/jugadores', label: 'Jugadores' },
]

function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <nav className="navbar">
        <NavLink to="/" className="navbar-brand" onClick={() => setOpen(false)}>
          Liga <span>Juvenil</span>
        </NavLink>

        <ul className="navbar-links">
          {LINKS.map(l => (
            <li key={l.to}>
              <NavLink to={l.to}>{l.label}</NavLink>
            </li>
          ))}
        </ul>

        <NavLink to="/admin" className="navbar-admin-link">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Área Admin
        </NavLink>

        <button
          className="navbar-hamburger"
          onClick={() => setOpen(o => !o)}
          aria-label="Menú"
        >
          <span className={`hamburger-icon ${open ? 'hamburger-icon--open' : ''}`} />
        </button>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-menu ${open ? 'mobile-menu--open' : ''}`}>
        {LINKS.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            className="mobile-menu__link"
            onClick={() => setOpen(false)}
          >
            {l.label}
          </NavLink>
        ))}
        <NavLink
          to="/admin"
          className="mobile-menu__link mobile-menu__link--admin"
          onClick={() => setOpen(false)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Área Admin
        </NavLink>
      </div>

      {open && <div className="mobile-overlay" onClick={() => setOpen(false)} />}
    </>
  )
}

export default Navbar
