import { Routes, Route, Navigate } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from './context/AuthContext'

import Inicio from './pages/Inicio'
import Clasificacion from './pages/Clasificacion'
import Partidos from './pages/Partidos'
import Equipos from './pages/Equipos'
import EquipoDetalle from './pages/EquipoDetalle'
import Jugadores from './pages/Jugadores'
import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'

function App() {
  const { token } = useContext(AuthContext)

  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/clasificacion" element={<Clasificacion />} />
      <Route path="/partidos" element={<Partidos />} />
      <Route path="/equipos" element={<Equipos />} />
      <Route path="/equipos/:id" element={<EquipoDetalle />} />
      <Route path="/jugadores" element={<Jugadores />} />
      <Route path="/admin" element={<Login />} />
      <Route
        path="/admin/dashboard"
        element={token ? <Dashboard /> : <Navigate to="/admin" />}
      />
    </Routes>
  )
}

export default App
