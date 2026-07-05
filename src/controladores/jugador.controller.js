var JugadorService = require('../servicios/jugador.service')

exports.getJugadores = async function (req, res) {
    var filtro = {}
    if (req.query.equipo) filtro.equipo = req.query.equipo
    try {
        var jugadores = await JugadorService.getJugadores(filtro, req.query.temporada || null)
        return res.status(200).json({ jugadores, mensaje: 'Jugadores obtenidos correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.getJugadorById = async function (req, res) {
    try {
        var jugador = await JugadorService.getJugadorById(req.params.id)
        if (!jugador) return res.status(404).json({ mensaje: 'Jugador no encontrado' })
        return res.status(200).json({ jugador, mensaje: 'Jugador obtenido correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.createJugador = async function (req, res) {
    var jugador = {
        nombre: req.body.nombre,
        apellido: req.body.apellido,
        categoria: req.body.categoria,
        equipo: req.body.equipo
    }
    try {
        var jugadorCreado = await JugadorService.createJugador(jugador)
        return res.status(201).json({ jugadorCreado, mensaje: 'Jugador creado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.updateJugador = async function (req, res) {
    var jugador = {
        nombre: req.body.nombre,
        apellido: req.body.apellido,
        categoria: req.body.categoria,
        equipo: req.body.equipo !== undefined ? req.body.equipo : undefined
    }
    try {
        var jugadorActualizado = await JugadorService.updateJugador(req.params.id, jugador)
        if (!jugadorActualizado) return res.status(404).json({ mensaje: 'Jugador no encontrado' })
        return res.status(200).json({ jugadorActualizado, mensaje: 'Jugador actualizado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.deleteJugador = async function (req, res) {
    try {
        var jugadorEliminado = await JugadorService.deleteJugador(req.params.id)
        if (!jugadorEliminado) return res.status(404).json({ mensaje: 'Jugador no encontrado' })
        return res.status(200).json({ mensaje: 'Jugador eliminado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}
