var { validationResult } = require('express-validator')

// Middleware que corta la request si hay errores de validación
var validar = function (req, res, next) {
    var errores = validationResult(req)
    if (!errores.isEmpty()) {
        return res.status(400).json({ errores: errores.array() })
    }
    next()
}

module.exports = validar
