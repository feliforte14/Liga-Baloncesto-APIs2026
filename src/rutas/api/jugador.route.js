var express = require('express')
var router = express.Router()
var { body, param } = require('express-validator')
var JugadorController = require('../../controladores/jugador.controller')
var authorization = require('../../middlewares/auth')
var validar = require('../../middlewares/validar')

var validacionJugador = [
    body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim(),
    body('apellido').notEmpty().withMessage('El apellido es obligatorio').trim(),
    body('categoria')
        .notEmpty().withMessage('La categoría es obligatoria')
        .isIn(['Sub-12', 'Sub-14', 'Sub-16', 'Sub-18', 'Sub-21'])
        .withMessage('Categoría inválida. Opciones: Sub-12, Sub-14, Sub-16, Sub-18, Sub-21'),
    body('equipo')
        .notEmpty().withMessage('El equipo es obligatorio')
        .isMongoId().withMessage('ID de equipo inválido')
]

var validacionUpdateJugador = [
    body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim(),
    body('apellido').notEmpty().withMessage('El apellido es obligatorio').trim(),
    body('categoria')
        .notEmpty().withMessage('La categoría es obligatoria')
        .isIn(['Sub-12', 'Sub-14', 'Sub-16', 'Sub-18', 'Sub-21'])
        .withMessage('Categoría inválida'),
    body('equipo').optional({ nullable: true }).isMongoId().withMessage('ID de equipo inválido')
]

var validarId = [
    param('id').isMongoId().withMessage('ID inválido')
]

// Rutas públicas
router.get('/', JugadorController.getJugadores)
router.get('/:id', validarId, validar, JugadorController.getJugadorById)

// Rutas protegidas
router.post('/', authorization, validacionJugador, validar, JugadorController.createJugador)
router.put('/:id', authorization, validarId, validacionUpdateJugador, validar, JugadorController.updateJugador)
router.delete('/:id', authorization, validarId, validar, JugadorController.deleteJugador)

module.exports = router
