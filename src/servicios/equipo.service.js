var Equipo = require('../modelos/Equipo.model')
var Jugador = require('../modelos/Jugador.model')
var Partido = require('../modelos/Partido.model')
var { getOrActiveTemporada } = require('../utils/temporada')
var { calcularStats } = require('../utils/stats')

// Si se pasa temporadaId, devuelve solo los equipos que jugaron en esa temporada.
// Si no, devuelve todos los equipos.
exports.getEquipos = async function (temporadaId) {
    try {
        var filtroEquipo = {}

        if (temporadaId) {
            var temporada = await getOrActiveTemporada(temporadaId)
            if (temporada) {
                var partidos = await Partido.find({ temporada: temporada._id }, 'equipoLocal equipoVisitante')
                var ids = [...new Set([
                    ...partidos.map(p => p.equipoLocal.toString()),
                    ...partidos.map(p => p.equipoVisitante.toString())
                ])]
                filtroEquipo = { _id: { $in: ids } }
            }
        }

        var equipos = await Equipo.find(filtroEquipo)

        var counts = await Jugador.aggregate([
            { $match: { equipo: { $in: equipos.map(e => e._id) } } },
            { $group: { _id: '$equipo', total: { $sum: 1 } } }
        ])
        var countMap = {}
        counts.forEach(function (c) { countMap[c._id.toString()] = c.total })

        return equipos.map(function (e) {
            var obj = e.toObject()
            obj.jugadores = countMap[e._id.toString()] || 0
            return obj
        })
    } catch (e) {
        throw Error('Error al obtener los equipos')
    }
}

exports.getEquipoById = async function (id, temporadaId) {
    try {
        var equipo = await Equipo.findById(id)
        if (!equipo) return null

        var temporada = await getOrActiveTemporada(temporadaId)
        var filtroPartidos = { $or: [{ equipoLocal: id }, { equipoVisitante: id }] }
        if (temporada) filtroPartidos.temporada = temporada._id

        var [jugadores, todosLosPartidos] = await Promise.all([
            Jugador.find({ equipo: id }),
            Partido.find(filtroPartidos)
                .populate('equipoLocal', 'nombre')
                .populate('equipoVisitante', 'nombre')
                .sort({ fecha: 1 })
        ])

        var partidosJugados    = todosLosPartidos.filter(p => p.estado === 'jugado')
        var partidosPendientes = todosLosPartidos.filter(p => p.estado === 'programado')
        var stats = calcularStats(partidosJugados, id)

        return { equipo, jugadores, partidosJugados, partidosPendientes, stats }
    } catch (e) {
        throw Error('Error al obtener el equipo')
    }
}

exports.createEquipo = async function (equipo) {
    try {
        var existente = await Equipo.findOne({
            nombre: { $regex: new RegExp(`^${equipo.nombre.trim()}$`, 'i') }
        })
        if (existente) throw Error(`Ya existe un equipo llamado "${equipo.nombre}"`)

        var nuevoEquipo = new Equipo({
            nombre: equipo.nombre,
            entrenador: equipo.entrenador,
            date: new Date()
        })
        return nuevoEquipo.save()
    } catch (e) {
        throw Error(e.message || 'Error al crear el equipo')
    }
}

exports.updateEquipo = async function (id, equipo) {
    try {
        var existente = await Equipo.findOne({
            _id: { $ne: id },
            nombre: { $regex: new RegExp(`^${equipo.nombre.trim()}$`, 'i') }
        })
        if (existente) throw Error(`Ya existe un equipo llamado "${equipo.nombre}"`)

        return Equipo.findByIdAndUpdate(
            id,
            { nombre: equipo.nombre, entrenador: equipo.entrenador },
            { new: true }
        )
    } catch (e) {
        throw Error(e.message || 'Error al actualizar el equipo')
    }
}

exports.deleteEquipo = async function (id) {
    try {
        var equipoEliminado = await Equipo.findByIdAndDelete(id)
        if (equipoEliminado) {
            await Jugador.updateMany({ equipo: id }, { $unset: { equipo: 1 } })
        }
        return equipoEliminado
    } catch (e) {
        throw Error('Error al eliminar el equipo')
    }
}
