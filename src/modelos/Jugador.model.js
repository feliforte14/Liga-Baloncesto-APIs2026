var mongoose = require('mongoose')

var JugadorSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    apellido: { type: String, required: true, trim: true },
    categoria: {
        type: String,
        required: true,
        enum: ['Sub-12', 'Sub-14', 'Sub-16', 'Sub-18', 'Sub-21']
    },
    equipo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Equipo',
        default: null
    },
    date: Date
})

JugadorSchema.index({ equipo: 1 })
JugadorSchema.index({ categoria: 1 })

const Jugador = mongoose.model('Jugador', JugadorSchema)

module.exports = Jugador
