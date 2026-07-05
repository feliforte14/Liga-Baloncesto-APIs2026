// src/config/db.js
// Este archivo se encarga de conectar el servidor a MongoDB.
// Si la conexion falla, el servidor se detiene porque sin base
// de datos ningun endpoint puede funcionar.

var mongoose = require('mongoose')

var conectarDB = async function () {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('Conectado a MongoDB correctamente')
    } catch (error) {
        console.error('Error al conectar a MongoDB:', error.message)
        process.exit(1)
    }
}

module.exports = conectarDB