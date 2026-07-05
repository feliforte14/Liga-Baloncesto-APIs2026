var PartidoService = require('../servicios/partido.service')

exports.getPartidos = async function (req, res) {
    var filtro = {}
    if (req.query.estado)    filtro.estado = req.query.estado
    if (req.query.temporada) filtro.temporada = req.query.temporada
    if (req.query.equipoId)  filtro.$or = [
        { equipoLocal: req.query.equipoId },
        { equipoVisitante: req.query.equipoId }
    ]
    try {
        var partidos = await PartidoService.getPartidos(filtro)
        return res.status(200).json({ partidos, mensaje: 'Partidos obtenidos correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.getPartidoById = async function (req, res) {
    try {
        var partido = await PartidoService.getPartidoById(req.params.id)
        if (!partido) {
            return res.status(404).json({ mensaje: 'Partido no encontrado' })
        }
        return res.status(200).json({ partido, mensaje: 'Partido obtenido correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.createPartido = async function (req, res) {
    var partido = {
        equipoLocal: req.body.equipoLocal,
        equipoVisitante: req.body.equipoVisitante,
        temporada: req.body.temporada,
        categoria: req.body.categoria,
        fecha: req.body.fecha,
        horario: req.body.horario,
        lugar: req.body.lugar
    }
    try {
        var partidoCreado = await PartidoService.createPartido(partido)
        return res.status(201).json({ partidoCreado, mensaje: 'Partido creado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.updatePartido = async function (req, res) {
    var partido = {
        equipoLocal: req.body.equipoLocal,
        equipoVisitante: req.body.equipoVisitante,
        categoria: req.body.categoria,
        fecha: req.body.fecha,
        horario: req.body.horario,
        lugar: req.body.lugar
    }
    try {
        var partidoActualizado = await PartidoService.updatePartido(req.params.id, partido)
        if (!partidoActualizado) {
            return res.status(404).json({ mensaje: 'Partido no encontrado' })
        }
        return res.status(200).json({ partidoActualizado, mensaje: 'Partido actualizado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.cargarResultado = async function (req, res) {
    var resultado = {
        puntosLocal: req.body.puntosLocal,
        puntosVisitante: req.body.puntosVisitante
    }
    try {
        var partidoActualizado = await PartidoService.cargarResultado(req.params.id, resultado)
        if (!partidoActualizado) {
            return res.status(404).json({ mensaje: 'Partido no encontrado' })
        }
        return res.status(200).json({ partidoActualizado, mensaje: 'Resultado cargado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}

exports.deletePartido = async function (req, res) {
    try {
        var partidoEliminado = await PartidoService.deletePartido(req.params.id)
        if (!partidoEliminado) {
            return res.status(404).json({ mensaje: 'Partido no encontrado' })
        }
        return res.status(200).json({ mensaje: 'Partido eliminado correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}
