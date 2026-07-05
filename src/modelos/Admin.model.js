// Este archivo define como se guarda un administrador en la base de datos.

var mongoose = require('mongoose')

// Aca definimos los campos que va a tener cada administrador en MongoDB
var AdminSchema = new mongoose.Schema({
    usuario: String,   // nombre de usuario para iniciar sesion
    email: String,     // email del administrador
    password: String,  // contrasena guardada como hash (nunca en texto plano)
    date: Date         // fecha en que se creo el administrador
})

// Creamos el modelo con el esquema de arriba
// Mongoose va a crear automaticamente la coleccion "admins" en MongoDB
const Admin = mongoose.model('Admin', AdminSchema)

// Exportamos el modelo para poder usarlo en otros archivos
module.exports = Admin