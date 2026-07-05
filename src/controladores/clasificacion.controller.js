var ClasificacionService = require('../servicios/clasificacion.service')

exports.getClasificacion = async function (req, res) {
    try {
        var clasificacion = await ClasificacionService.getClasificacion(req.query.temporada)
        return res.status(200).json({ clasificacion, mensaje: 'Clasificacion obtenida correctamente' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}
