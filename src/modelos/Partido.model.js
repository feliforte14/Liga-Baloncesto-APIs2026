var mongoose = require('mongoose')

var PartidoSchema = new mongoose.Schema({
    equipoLocal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Equipo',
        required: true
    },
    equipoVisitante: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Equipo',
        required: true
    },
    temporada: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Temporada',
        required: true
    },
    categoria: {
        type: String,
        required: true,
        enum: ['Sub-12', 'Sub-14', 'Sub-16', 'Sub-18', 'Sub-21']
    },
    fecha: { type: Date, required: true },
    horario: { type: String, required: true },
    lugar: { type: String, required: true },
    estado: {
        type: String,
        enum: ['programado', 'jugado'],
        default: 'programado'
    },
    resultado: {
        puntosLocal: Number,
        puntosVisitante: Number
    },
    date: Date
})

PartidoSchema.index({ temporada: 1, estado: 1 })
PartidoSchema.index({ temporada: 1, equipoLocal: 1 })
PartidoSchema.index({ temporada: 1, equipoVisitante: 1 })

const Partido = mongoose.model('Partido', PartidoSchema)

module.exports = Partido
