var express = require('express')
var router = express.Router()
var { body, param } = require('express-validator')
var PartidoController = require('../../controladores/partido.controller')
var authorization = require('../../middlewares/auth')
var validar = require('../../middlewares/validar')

var validarId = [
    param('id').isMongoId().withMessage('ID inválido')
]

var validacionPartido = [
    body('equipoLocal')
        .notEmpty().withMessage('El equipo local es obligatorio')
        .isMongoId().withMessage('ID de equipo local inválido'),
    body('equipoVisitante')
        .notEmpty().withMessage('El equipo visitante es obligatorio')
        .isMongoId().withMessage('ID de equipo visitante inválido'),
    body('categoria')
        .notEmpty().withMessage('La categoría es obligatoria')
        .isIn(['Sub-12', 'Sub-14', 'Sub-16', 'Sub-18', 'Sub-21']).withMessage('Categoría inválida'),
    body('fecha').notEmpty().withMessage('La fecha es obligatoria').isISO8601().withMessage('Fecha inválida'),
    body('horario').notEmpty().withMessage('El horario es obligatorio')
        .matches(/^\d{2}:\d{2}$/).withMessage('Formato de horario inválido. Use HH:MM'),
    body('lugar').notEmpty().withMessage('El lugar es obligatorio').trim()
]

var validacionResultado = [
    body('puntosLocal')
        .notEmpty().withMessage('Los puntos del equipo local son obligatorios')
        .isInt({ min: 0 }).withMessage('Los puntos deben ser un número entero positivo'),
    body('puntosVisitante')
        .notEmpty().withMessage('Los puntos del equipo visitante son obligatorios')
        .isInt({ min: 0 }).withMessage('Los puntos deben ser un número entero positivo')
]

// Rutas públicas
router.get('/', PartidoController.getPartidos)
router.get('/:id', validarId, validar, PartidoController.getPartidoById)

// Rutas protegidas
router.post('/', authorization, validacionPartido, validar, PartidoController.createPartido)
router.put('/:id/resultado', authorization, validarId, validacionResultado, validar, PartidoController.cargarResultado)
router.put('/:id', authorization, validarId, validacionPartido, validar, PartidoController.updatePartido)
router.delete('/:id', authorization, validarId, validar, PartidoController.deletePartido)

module.exports = router
