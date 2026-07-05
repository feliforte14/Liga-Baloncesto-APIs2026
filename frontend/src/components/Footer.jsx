import { NavLink } from 'react-router-dom'

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-brand__name">Liga <span>Juvenil</span></span>
          <p className="footer-brand__desc">
            Gestión oficial de la liga de baloncesto juvenil.
            Seguí equipos, partidos y clasificaciones en tiempo real.
          </p>
        </div>

        <div className="footer-nav">
          <h4>Navegación</h4>
          <ul>
            <li><NavLink to="/clasificacion">Clasificación</NavLink></li>
            <li><NavLink to="/partidos">Partidos</NavLink></li>
            <li><NavLink to="/equipos">Equipos</NavLink></li>
            <li><NavLink to="/jugadores">Jugadores</NavLink></li>
          </ul>
        </div>

        <div className="footer-nav">
          <h4>Administración</h4>
          <ul>
            <li><NavLink to="/admin">Acceso Admin</NavLink></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {year} Liga de Baloncesto Juvenil. Todos los derechos reservados.</span>
      </div>
    </footer>
  )
}

export default Footer
