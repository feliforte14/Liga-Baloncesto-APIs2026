/**
 * Calcula stats de un equipo a partir de sus partidos jugados.
 * @param {Array} partidos - partidos ya filtrados por estado=jugado
 * @param {string} equipoId - _id del equipo como string
 */
function calcularStats(partidos, equipoId) {
    var id = equipoId.toString()
    var PJ = 0, PG = 0, PE = 0, PP = 0, TF = 0, TC = 0

    partidos.forEach(function (p) {
        var localId = p.equipoLocal?._id ? p.equipoLocal._id.toString() : p.equipoLocal.toString()
        var visitanteId = p.equipoVisitante?._id ? p.equipoVisitante._id.toString() : p.equipoVisitante.toString()
        var esLocal = localId === id
        var esVisitante = visitanteId === id
        if (!esLocal && !esVisitante) return

        if (!p.resultado) return
        PJ++
        var puntosEquipo = esLocal ? p.resultado.puntosLocal : p.resultado.puntosVisitante
        var puntosRival  = esLocal ? p.resultado.puntosVisitante : p.resultado.puntosLocal
        TF += puntosEquipo
        TC += puntosRival

        if (puntosEquipo > puntosRival)       PG++
        else if (puntosEquipo === puntosRival) PE++
        else                                   PP++
    })

    return { PJ, PG, PE, PP, TF, TC, DT: TF - TC, Pts: PG * 3 + PE }
}

module.exports = { calcularStats }
