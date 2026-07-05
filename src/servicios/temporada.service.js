var Temporada = require('../modelos/Temporada.model')
var Partido = require('../modelos/Partido.model')

exports.getTemporadaActiva = async function () {
    try {
        var temporada = await Temporada.findOne({ activa: true })
        return temporada
    } catch (e) {
        throw Error('Error al obtener la temporada activa')
    }
}

exports.getTemporadas = async function () {
    try {
        var temporadas = await Temporada.find().sort({ anio: -1 })
        return temporadas
    } catch (e) {
        throw Error('Error al obtener las temporadas')
    }
}

exports.createTemporada = async function (datos) {
    try {
        var existente = await Temporada.findOne({ anio: datos.anio })
        if (existente) throw Error(`Ya existe una temporada para el año ${datos.anio}`)

        // Si la nueva temporada es activa, desactivamos todas las demás
        if (datos.activa) {
            await Temporada.updateMany({}, { activa: false })
        }

        var nueva = new Temporada({
            nombre: datos.nombre,
            anio: datos.anio,
            activa: datos.activa || false,
            date: new Date()
        })
        return await nueva.save()
    } catch (e) {
        throw Error(e.message || 'Error al crear la temporada')
    }
}

exports.deleteTemporada = async function (id) {
    try {
        var temporada = await Temporada.findById(id)
        if (!temporada) return null
        if (temporada.activa) throw Error('No se puede eliminar la temporada activa')

        var tienePartidos = await Partido.exists({ temporada: id })
        if (tienePartidos) throw Error('No se puede eliminar una temporada con partidos asociados')

        return await Temporada.findByIdAndDelete(id)
    } catch (e) {
        throw Error(e.message || 'Error al eliminar la temporada')
    }
}

// Activa una temporada y desactiva todas las demás
exports.activarTemporada = async function (id) {
    try {
        await Temporada.updateMany({}, { activa: false })
        var temporada = await Temporada.findByIdAndUpdate(id, { activa: true }, { new: true })
        return temporada
    } catch (e) {
        throw Error('Error al activar la temporada')
    }
}
