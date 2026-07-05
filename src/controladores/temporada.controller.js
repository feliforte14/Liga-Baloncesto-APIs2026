var TemporadaService = require('../servicios/temporada.service')

exports.getTemporadaActiva = async function (req, res, next) {
    try {
        var temporada = await TemporadaService.getTemporadaActiva()
        if (!temporada) {
            return res.status(404).json({ mensaje: 'No hay temporada activa' })
        }
        return res.status(200).json({ temporada, mensaje: 'Temporada activa obtenida' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.getTemporadas = async function (req, res, next) {
    try {
        var temporadas = await TemporadaService.getTemporadas()
        return res.status(200).json({ temporadas, mensaje: 'Temporadas obtenidas correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.createTemporada = async function (req, res, next) {
    var datos = {
        nombre: req.body.nombre,
        anio: req.body.anio,
        activa: req.body.activa
    }
    try {
        var temporada = await TemporadaService.createTemporada(datos)
        return res.status(201).json({ temporada, mensaje: 'Temporada creada correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.deleteTemporada = async function (req, res, next) {
    try {
        var temporada = await TemporadaService.deleteTemporada(req.params.id)
        if (!temporada) return res.status(404).json({ mensaje: 'Temporada no encontrada' })
        return res.status(200).json({ mensaje: 'Temporada eliminada correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.activarTemporada = async function (req, res, next) {
    try {
        var temporada = await TemporadaService.activarTemporada(req.params.id)
        if (!temporada) {
            return res.status(404).json({ mensaje: 'Temporada no encontrada' })
        }
        return res.status(200).json({ temporada, mensaje: 'Temporada activada correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}
