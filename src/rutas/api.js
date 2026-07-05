// src/rutas/api.js
var express = require('express')
var router = express.Router()

var authRouter          = require('./api/auth.route')
var equipoRouter        = require('./api/equipo.route')
var jugadorRouter       = require('./api/jugador.route')
var partidoRouter       = require('./api/partido.route')
var clasificacionRouter = require('./api/clasificacion.route')
var temporadaRouter     = require('./api/temporada.route')

router.use('/auth',          authRouter)
router.use('/equipos',       equipoRouter)
router.use('/jugadores',     jugadorRouter)
router.use('/partidos',      partidoRouter)
router.use('/clasificacion', clasificacionRouter)
router.use('/temporadas',    temporadaRouter)

router.get('/ping', (req, res) => {
    res.json({ mensaje: 'API funcionando' })
})

module.exports = router