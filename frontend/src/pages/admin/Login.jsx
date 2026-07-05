import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../../components/Navbar'

function Login() {
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const { login } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      const response = await api.post('/auth/login', { usuario, password })
      const { token, usuario: user } = response.data.resultado
      login(token, user)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Credenciales inválidas')
    } finally {
      setCargando(false)
    }
  }

  return (
    <>
      <Navbar />
      <div className="login-container">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Panel Admin</h1>
        <p className="subtitle">Ingresá tus credenciales para continuar</p>

        {error && <div className="error-msg">{error}</div>}

        <div className="form-group">
          <label>Usuario</label>
          <input
            placeholder="Nombre de usuario"
            value={usuario}
            onChange={e => setUsuario(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Contraseña</label>
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={cargando}>
          {cargando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
    </div>
    </>
  )
}

export default Login
