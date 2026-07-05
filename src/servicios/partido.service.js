var Partido = require('../modelos/Partido.model')
var Temporada = require('../modelos/Temporada.model')
var Equipo = require('../modelos/Equipo.model')
var Jugador = require('../modelos/Jugador.model')

exports.getPartidos = async function (filtro) {
    try {
        var partidos = await Partido.find(filtro)
            .populate('equipoLocal', 'nombre')
            .populate('equipoVisitante', 'nombre')
            .sort({ fecha: 1 })
        return partidos
    } catch (e) {
        throw Error('Error al obtener los partidos')
    }
}

exports.getPartidoById = async function (id) {
    try {
        var partido = await Partido.findById(id)
            .populate('equipoLocal', 'nombre')
            .populate('equipoVisitante', 'nombre')
        return partido
    } catch (e) {
        throw Error('Error al obtener el partido')
    }
}

exports.createPartido = async function (partido) {
    try {
        // Validar que local y visitante no sean el mismo equipo
        if (partido.equipoLocal.toString() === partido.equipoVisitante.toString()) {
            throw Error('El equipo local y visitante no pueden ser el mismo')
        }

        var [equipoLocal, equipoVisitante] = await Promise.all([
            Equipo.findById(partido.equipoLocal),
            Equipo.findById(partido.equipoVisitante)
        ])
        if (!equipoLocal) throw Error('El equipo local no existe')
        if (!equipoVisitante) throw Error('El equipo visitante no existe')

        var [jugadoresLocal, jugadoresVisitante] = await Promise.all([
            Jugador.countDocuments({ equipo: partido.equipoLocal, categoria: partido.categoria }),
            Jugador.countDocuments({ equipo: partido.equipoVisitante, categoria: partido.categoria })
        ])
        if (jugadoresLocal < 5) throw Error(`${equipoLocal.nombre} no tiene suficientes jugadores en ${partido.categoria} (tiene ${jugadoresLocal}, mínimo 5)`)
        if (jugadoresVisitante < 5) throw Error(`${equipoVisitante.nombre} no tiene suficientes jugadores en ${partido.categoria} (tiene ${jugadoresVisitante}, mínimo 5)`)

        // Si no viene temporadaId, usamos la activa
        var temporadaId = partido.temporada
        if (!temporadaId) {
            var temporadaActiva = await Temporada.findOne({ activa: true })
            if (!temporadaActiva) throw Error('No hay ninguna temporada activa')
            temporadaId = temporadaActiva._id
        }

        var fixture = await Partido.findOne({
            temporada: temporadaId,
            categoria: partido.categoria,
            $or: [
                { equipoLocal: partido.equipoLocal, equipoVisitante: partido.equipoVisitante },
                { equipoLocal: partido.equipoVisitante, equipoVisitante: partido.equipoLocal }
            ]
        })
        if (fixture) throw Error(`${equipoLocal.nombre} y ${equipoVisitante.nombre} ya tienen un partido en ${partido.categoria} esta temporada`)

        var nuevoPartido = new Partido({
            equipoLocal: partido.equipoLocal,
            equipoVisitante: partido.equipoVisitante,
            temporada: temporadaId,
            categoria: partido.categoria,
            fecha: partido.fecha,
            horario: partido.horario,
            lugar: partido.lugar,
            estado: 'programado',
            date: new Date()
        })
        var partidoGuardado = await nuevoPartido.save()
        return partidoGuardado
    } catch (e) {
        throw Error(e.message || 'Error al crear el partido')
    }
}

exports.updatePartido = async function (id, partido) {
    try {
        var existing = await Partido.findById(id)
        if (!existing) return null

        if (partido.equipoLocal.toString() === partido.equipoVisitante.toString()) {
            throw Error('El equipo local y visitante no pueden ser el mismo')
        }

        var [equipoLocal, equipoVisitante] = await Promise.all([
            Equipo.findById(partido.equipoLocal),
            Equipo.findById(partido.equipoVisitante)
        ])
        if (!equipoLocal) throw Error('El equipo local no existe')
        if (!equipoVisitante) throw Error('El equipo visitante no existe')

        var partidoActualizado = await Partido.findByIdAndUpdate(
            id,
            {
                equipoLocal: partido.equipoLocal,
                equipoVisitante: partido.equipoVisitante,
                categoria: partido.categoria,
                fecha: partido.fecha,
                horario: partido.horario,
                lugar: partido.lugar
            },
            { new: true }
        )
        return partidoActualizado
    } catch (e) {
        throw Error(e.message || 'Error al actualizar el partido')
    }
}

exports.cargarResultado = async function (id, resultado) {
    try {
        var existing = await Partido.findById(id)
        if (!existing) return null

        var pLocal = Number(resultado.puntosLocal)
        var pVisitante = Number(resultado.puntosVisitante)

        if (isNaN(pLocal) || isNaN(pVisitante) || pLocal < 0 || pVisitante < 0) {
            throw Error('Los puntos deben ser números positivos')
        }

        var partidoActualizado = await Partido.findByIdAndUpdate(
            id,
            {
                'resultado.puntosLocal': pLocal,
                'resultado.puntosVisitante': pVisitante,
                estado: 'jugado'
            },
            { new: true }
        )
        return partidoActualizado
    } catch (e) {
        throw Error(e.message || 'Error al cargar el resultado')
    }
}

exports.deletePartido = async function (id) {
    try {
        var existing = await Partido.findById(id)
        if (!existing) return null

        var partidoEliminado = await Partido.findByIdAndDelete(id)
        return partidoEliminado
    } catch (e) {
        throw Error(e.message || 'Error al eliminar el partido')
    }
}
