var express = require('express')
var router = express.Router()
var { body, param } = require('express-validator')
var TemporadaController = require('../../controladores/temporada.controller')
var authorization = require('../../middlewares/auth')
var validar = require('../../middlewares/validar')

var validacionTemporada = [
    body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim(),
    body('anio')
        .notEmpty().withMessage('El año es obligatorio')
        .isInt({ min: 2000, max: 2100 }).withMessage('El año debe ser un número entero entre 2000 y 2100')
]

var validarId = [
    param('id').isMongoId().withMessage('ID inválido')
]

// Rutas públicas
router.get('/activa', TemporadaController.getTemporadaActiva)
router.get('/', TemporadaController.getTemporadas)

// Rutas protegidas
router.post('/', authorization, validacionTemporada, validar, TemporadaController.createTemporada)
router.put('/:id/activar', authorization, validarId, validar, TemporadaController.activarTemporada)
router.delete('/:id', authorization, validarId, validar, TemporadaController.deleteTemporada)

module.exports = router
