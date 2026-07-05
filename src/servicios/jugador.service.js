var Jugador = require('../modelos/Jugador.model')
var Equipo = require('../modelos/Equipo.model')
var { getOrActiveTemporada } = require('../utils/temporada')

exports.getJugadorById = async function (id) {
    try {
        var jugador = await Jugador.findById(id).populate('equipo', 'nombre entrenador')
        return jugador
    } catch (e) {
        throw Error('Error al obtener el jugador')
    }
}

exports.getJugadores = async function (filtro, temporadaId) {
    try {
        if (temporadaId) {
            var temporada = await getOrActiveTemporada(temporadaId)
            if (temporada) {
                var Partido = require('../modelos/Partido.model')
                var partidos = await Partido.find({ temporada: temporada._id }, 'equipoLocal equipoVisitante')
                var equipoIds = [...new Set([
                    ...partidos.map(p => p.equipoLocal.toString()),
                    ...partidos.map(p => p.equipoVisitante.toString())
                ])]
                filtro.equipo = { $in: equipoIds }
            }
        }
        var jugadores = await Jugador.find(filtro).populate('equipo', 'nombre entrenador')
        return jugadores
    } catch (e) {
        throw Error('Error al obtener los jugadores')
    }
}

// Crear un nuevo jugador
exports.createJugador = async function (jugador) {
    try {
        var equipo = await Equipo.findById(jugador.equipo)
        if (!equipo) throw Error('El equipo especificado no existe')

        var nuevoJugador = new Jugador({
            nombre: jugador.nombre,
            apellido: jugador.apellido,
            categoria: jugador.categoria,
            equipo: jugador.equipo,
            date: new Date()
        })
        var jugadorGuardado = await nuevoJugador.save()
        return jugadorGuardado
    } catch (e) {
        throw Error(e.message || 'Error al crear el jugador')
    }
}

// Actualizar un jugador existente
exports.updateJugador = async function (id, jugador) {
    try {
        var campos = { nombre: jugador.nombre, apellido: jugador.apellido, categoria: jugador.categoria }

        if (jugador.equipo !== undefined) {
            if (jugador.equipo === null) {
                campos.equipo = null
            } else {
                var equipo = await Equipo.findById(jugador.equipo)
                if (!equipo) throw Error('El equipo especificado no existe')
                campos.equipo = jugador.equipo
            }
        }

        var jugadorActualizado = await Jugador.findByIdAndUpdate(id, campos, { new: true })
        return jugadorActualizado
    } catch (e) {
        throw Error(e.message || 'Error al actualizar el jugador')
    }
}

// Eliminar un jugador
exports.deleteJugador = async function (id) {
    try {
        var jugadorEliminado = await Jugador.findByIdAndDelete(id)
        return jugadorEliminado
    } catch (e) {
        throw Error('Error al eliminar el jugador')
    }
}