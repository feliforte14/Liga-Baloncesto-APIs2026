var mongoose = require('mongoose')

var TemporadaSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    anio: { type: Number, required: true, unique: true, min: 2000, max: 2100 },
    activa: { type: Boolean, default: false },
    date: Date
})

TemporadaSchema.index({ activa: 1 })

const Temporada = mongoose.model('Temporada', TemporadaSchema)

module.exports = Temporada
