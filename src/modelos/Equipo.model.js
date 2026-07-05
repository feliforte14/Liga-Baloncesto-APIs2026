var mongoose = require('mongoose')

var EquipoSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true, unique: true },
    entrenador: { type: String, required: true, trim: true },
    date: Date
})

const Equipo = mongoose.model('Equipo', EquipoSchema)

module.exports = Equipo
