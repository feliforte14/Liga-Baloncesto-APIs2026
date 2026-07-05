// server.js
// Punto de entrada del servidor. Configura Express,
// conecta a MongoDB y arranca el servidor.

var express = require('express')
var cors = require('cors')
var morgan = require('morgan')
require('dotenv').config()

var conectarDB = require('./src/config/db')
var apiRouter = require('./src/rutas/api')

var app = express()

// Conectar a MongoDB
conectarDB()

// Middlewares globales
app.use(cors())
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ mensaje: 'API Liga de Baloncesto Juvenil funcionando' })
})

// Montar todas las rutas bajo /api
app.use('/api', apiRouter)

// Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

var PORT = process.env.PORT || 3001
app.listen(PORT, () => {
    console.log('Servidor corriendo en puerto', PORT)
})