
// Este archivo define el endpoint de clasificacion.
// Es publico — cualquiera puede ver la tabla.

var express = require('express')
var router = express.Router()
var ClasificacionController = require('../../controladores/clasificacion.controller')

// Ruta publica — devuelve la tabla de clasificacion calculada
router.get('/', ClasificacionController.getClasificacion)

module.exports = router