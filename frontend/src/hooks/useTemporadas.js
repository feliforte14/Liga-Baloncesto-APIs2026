import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'

export function useTemporadas() {
  const [temporadas, setTemporadas] = useState([])
  const [activa, setActiva] = useState(null)

  const cargar = useCallback(() => {
    api.get('/temporadas').then(r => {
      const list = r.data.temporadas || []
      setTemporadas(list)
      setActiva(list.find(t => t.activa) || null)
    }).catch(() => {})
  }, [])

  useEffect(() => { cargar() }, [cargar])

  return { temporadas, activa, reload: cargar }
}
