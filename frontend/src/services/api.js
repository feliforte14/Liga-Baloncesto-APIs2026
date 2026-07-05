import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3001/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  config.headers = config.headers || {}
  if (token) {
    config.headers['x-access-token'] = token
  }
  return config
})

export default api
