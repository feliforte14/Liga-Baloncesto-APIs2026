var EquipoService = require('../servicios/equipo.service')

exports.getEquipos = async function (req, res) {
    try {
        var equipos = await EquipoService.getEquipos(req.query.temporada || null)
        return res.status(200).json({ equipos, mensaje: 'Equipos obtenidos correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.getEquipoById = async function (req, res) {
    try {
        var resultado = await EquipoService.getEquipoById(req.params.id, req.query.temporada || null)
        if (!resultado) {
            return res.status(404).json({ mensaje: 'Equipo no encontrado' })
        }
        return res.status(200).json({ ...resultado, mensaje: 'Equipo obtenido correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.createEquipo = async function (req, res) {
    var equipo = {
        nombre: req.body.nombre,
        entrenador: req.body.entrenador
    }
    try {
        var equipoCreado = await EquipoService.createEquipo(equipo)
        return res.status(201).json({ equipoCreado, mensaje: 'Equipo creado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.updateEquipo = async function (req, res) {
    var equipo = {
        nombre: req.body.nombre,
        entrenador: req.body.entrenador
    }
    try {
        var equipoActualizado = await EquipoService.updateEquipo(req.params.id, equipo)
        if (!equipoActualizado) {
            return res.status(404).json({ mensaje: 'Equipo no encontrado' })
        }
        return res.status(200).json({ equipoActualizado, mensaje: 'Equipo actualizado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.deleteEquipo = async function (req, res) {
    try {
        var equipoEliminado = await EquipoService.deleteEquipo(req.params.id)
        if (!equipoEliminado) {
            return res.status(404).json({ mensaje: 'Equipo no encontrado' })
        }
        return res.status(200).json({ mensaje: 'Equipo eliminado. Los jugadores quedaron sin equipo asignado.' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}
