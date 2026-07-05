
// Este archivo contiene la logica del login.
// Busca el administrador en la base de datos, verifica la contraseña
// y genera el token JWT si las credenciales son correctas.

var Admin = require('../modelos/Admin.model')
var bcrypt = require('bcryptjs')
var jwt = require('jsonwebtoken')

// Funcion para iniciar sesion
exports.loginAdmin = async function (usuario, password) {

    try {
        // Buscamos el administrador por su nombre de usuario en MongoDB
        var admin = await Admin.findOne({ usuario: usuario })


        // Si no existe el usuario, lanzamos un error
        if (!admin) {
            throw Error('Usuario no encontrado')
        }

        // Comparamos la contraseña ingresada con el hash guardado en la base de datos
        var passwordValida = bcrypt.compareSync(password, admin.password)
        if (!passwordValida) {
            return 0  // devolvemos 0 si la contraseña es incorrecta, igual que la profe
        }

        // Si las credenciales son correctas, generamos el token JWT
        var token = jwt.sign(
            { id: admin._id },           // datos que viajan dentro del token
            process.env.JWT_SECRET,      // clave secreta del archivo .env
            { expiresIn: process.env.JWT_EXPIRES_IN }  // tiempo de expiracion
        )

        // Devolvemos el token y los datos del admin (sin la contraseña)
        return { token: token, usuario: admin.usuario, email: admin.email }

    } catch (e) {
        throw Error('Error al iniciar sesion: ' + e.message)
    }
}