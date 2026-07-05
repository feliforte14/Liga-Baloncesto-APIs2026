
// Este archivo define los endpoints de autenticacion.
// Por ahora solo tenemos uno: el login del administrador.

var express = require('express')
var router = express.Router()
var { body } = require('express-validator')
var AuthController = require('../../controladores/auth.controller')
var validar = require('../../middlewares/validar')

var validacionLogin = [
    body('usuario').notEmpty().withMessage('El usuario es obligatorio').trim(),
    body('password').notEmpty().withMessage('La contraseña es obligatoria')
]

// POST /api/auth/login — inicia sesion y devuelve el token JWT
router.post('/login', validacionLogin, validar, AuthController.loginAdmin)

// Exportamos el router para conectarlo en api.js
module.exports = router