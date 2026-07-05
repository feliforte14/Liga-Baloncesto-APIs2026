var AuthService = require('../servicios/auth.service')

exports.loginAdmin = async function (req, res) {
    var usuario = req.body.usuario
    var password = req.body.password
    try {
        var resultado = await AuthService.loginAdmin(usuario, password)
        if (resultado === 0) {
            return res.status(400).json({ mensaje: 'Contraseña incorrecta' })
        }
        return res.status(200).json({ resultado, mensaje: 'Login exitoso' })
    } catch (e) {
        return res.status(400).json({ mensaje: e.message })
    }
}
