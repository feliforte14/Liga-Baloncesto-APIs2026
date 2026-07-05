
// Este archivo verifica que el usuario este autenticado antes de permitirle acceder a las rutas protegidas del panel administrativo.

var jwt = require('jsonwebtoken')

// Funcion middleware — se ejecuta entre la ruta y el controller
var authorization = function (req, res, next) {

    // Buscamos el token en el header de la request
    var token = req.headers['x-access-token']


    // Si no hay token, rechazamos la request
    var msg = { auth: false, message: 'No token provided.' }
    if (!token)
        return res.status(401).send(msg)

    // Verificamos que el token sea valido y no haya expirado
    jwt.verify(token, process.env.JWT_SECRET, function (err, decoded) {
        var msg = { auth: false, message: 'Failed to authenticate token.' }
        if (err)
            return res.status(401).send(msg)
        req.adminId = decoded.id  // guardamos el id del admin en la request
        next()                    // token valido — continuamos al controller
    })
}

// Exportamos el middleware para usarlo en las rutas protegidas
module.exports = authorization