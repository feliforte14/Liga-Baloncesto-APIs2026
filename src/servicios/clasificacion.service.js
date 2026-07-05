var Partido = require('../modelos/Partido.model')
var Equipo  = require('../modelos/Equipo.model')
var { getOrActiveTemporada } = require('../utils/temporada')
var { calcularStats } = require('../utils/stats')

var CATEGORIAS = ['Sub-12', 'Sub-14', 'Sub-16', 'Sub-18', 'Sub-21']

exports.getClasificacion = async function (temporadaId) {
    try {
        var temporada = await getOrActiveTemporada(temporadaId)
        if (!temporada) return {}

        var todosLosPartidos = await Partido.find({ temporada: temporada._id })
        var partidosJugados  = todosLosPartidos.filter(p => p.estado === 'jugado')

        // Obtener todos los equipos que participaron en algún partido de esta temporada
        var todosIds = [...new Set([
            ...todosLosPartidos.map(p => p.equipoLocal.toString()),
            ...todosLosPartidos.map(p => p.equipoVisitante.toString())
        ])]
        var equipos = await Equipo.find({ _id: { $in: todosIds } })
        var nombreMap = {}
        equipos.forEach(function (e) { nombreMap[e._id.toString()] = e.nombre })

        var porCategoria = {}

        for (var cat of CATEGORIAS) {
            var partidosCat = todosLosPartidos.filter(p => p.categoria === cat)
            if (partidosCat.length === 0) continue

            var idsEquipos = [...new Set([
                ...partidosCat.map(p => p.equipoLocal.toString()),
                ...partidosCat.map(p => p.equipoVisitante.toString())
            ])]

            var jugadosCat = partidosJugados.filter(p => p.categoria === cat)

            var filas = idsEquipos.map(function (equipoId) {
                var stats = calcularStats(jugadosCat, equipoId)
                return Object.assign({ _id: equipoId, equipo: nombreMap[equipoId] || equipoId }, stats)
            })

            filas.sort(function (a, b) {
                if (b.Pts !== a.Pts) return b.Pts - a.Pts
                if (b.DT  !== a.DT)  return b.DT  - a.DT
                return b.TF - a.TF
            })

            porCategoria[cat] = filas.map(function (fila, index) {
                return Object.assign({ posicion: index + 1 }, fila)
            })
        }

        return porCategoria

    } catch (e) {
        throw Error('Error al calcular la clasificacion')
    }
}
