var Temporada = require('../modelos/Temporada.model')

async function getOrActiveTemporada(temporadaId) {
    if (temporadaId) return Temporada.findById(temporadaId)
    return Temporada.findOne({ activa: true })
}

module.exports = { getOrActiveTemporada }
