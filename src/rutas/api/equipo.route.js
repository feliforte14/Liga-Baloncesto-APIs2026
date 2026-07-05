var express = require('express')
var router = express.Router()
var { body, param } = require('express-validator')
var EquipoController = require('../../controladores/equipo.controller')
var authorization = require('../../middlewares/auth')
var validar = require('../../middlewares/validar')

var validacionEquipo = [
    body('nombre').notEmpty().withMessage('El nombre del equipo es obligatorio').trim(),
    body('entrenador').notEmpty().withMessage('El entrenador es obligatorio').trim(),
]

var validarId = [
    param('id').isMongoId().withMessage('ID inválido')
]

// Rutas públicas
router.get('/', EquipoController.getEquipos)
router.get('/:id', validarId, validar, EquipoController.getEquipoById)

// Rutas protegidas
router.post('/', authorization, validacionEquipo, validar, EquipoController.createEquipo)
router.put('/:id', authorization, validarId, validacionEquipo, validar, EquipoController.updateEquipo)
router.delete('/:id', authorization, validarId, validar, EquipoController.deleteEquipo)

module.exports = router
