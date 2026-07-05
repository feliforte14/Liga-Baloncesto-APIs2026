// Borra todo y genera datos de prueba con equipos y jugadores de la NBA.
// Ejecutar: node src/scripts/reset.js

var mongoose = require('mongoose')
var bcrypt   = require('bcryptjs')
require('dotenv').config()

var Admin     = require('../modelos/Admin.model')
var Temporada = require('../modelos/Temporada.model')
var Equipo    = require('../modelos/Equipo.model')
var Jugador   = require('../modelos/Jugador.model')
var Partido   = require('../modelos/Partido.model')

// ── Datos NBA ─────────────────────────────────────────────────────────────────

var DATA = {
    'Sub-12': [
        {
            nombre: 'Los Angeles Lakers', entrenador: 'Darvin Ham',
            jugadores: [
                { nombre: 'LeBron',    apellido: 'James' },
                { nombre: 'Anthony',   apellido: 'Davis' },
                { nombre: 'Austin',    apellido: 'Reaves' },
                { nombre: 'D\'Angelo', apellido: 'Russell' },
                { nombre: 'Rui',       apellido: 'Hachimura' },
            ]
        },
        {
            nombre: 'Boston Celtics', entrenador: 'Joe Mazzulla',
            jugadores: [
                { nombre: 'Jayson',    apellido: 'Tatum' },
                { nombre: 'Jaylen',    apellido: 'Brown' },
                { nombre: 'Jrue',      apellido: 'Holiday' },
                { nombre: 'Al',        apellido: 'Horford' },
                { nombre: 'Kristaps',  apellido: 'Porzingis' },
            ]
        },
        // Equipo "de repuesto" con jugadores insuficientes (demo: validación mínimo 5)
        {
            nombre: 'Sacramento Kings', entrenador: 'Mike Brown',
            jugadores: [
                { nombre: 'De\'Aaron', apellido: 'Fox' },
                { nombre: 'Domantas',  apellido: 'Sabonis' },
                { nombre: 'Keegan',    apellido: 'Murray' },
                { nombre: 'Malik',     apellido: 'Monk' },
            ]
        },
        // Equipo "libre" sin partidos (demo: crear partido en vivo sin colisiones)
        {
            nombre: 'Orlando Magic', entrenador: 'Jamahl Mosley',
            jugadores: [
                { nombre: 'Paolo',     apellido: 'Banchero' },
                { nombre: 'Franz',     apellido: 'Wagner' },
                { nombre: 'Jalen',     apellido: 'Suggs' },
                { nombre: 'Wendell',   apellido: 'Carter Jr.' },
                { nombre: 'Cole',      apellido: 'Anthony' },
            ]
        },
    ],
    'Sub-14': [
        {
            nombre: 'Golden State Warriors', entrenador: 'Steve Kerr',
            jugadores: [
                { nombre: 'Stephen',   apellido: 'Curry' },
                { nombre: 'Klay',      apellido: 'Thompson' },
                { nombre: 'Draymond',  apellido: 'Green' },
                { nombre: 'Andrew',    apellido: 'Wiggins' },
                { nombre: 'Jonathan',  apellido: 'Kuminga' },
            ]
        },
        {
            nombre: 'Chicago Bulls', entrenador: 'Billy Donovan',
            jugadores: [
                { nombre: 'Zach',      apellido: 'LaVine' },
                { nombre: 'DeMar',     apellido: 'DeRozan' },
                { nombre: 'Nikola',    apellido: 'Vucevic' },
                { nombre: 'Coby',      apellido: 'White' },
                { nombre: 'Patrick',   apellido: 'Williams' },
            ]
        },
        {
            nombre: 'Indiana Pacers', entrenador: 'Rick Carlisle',
            jugadores: [
                { nombre: 'Tyrese',    apellido: 'Haliburton' },
                { nombre: 'Myles',     apellido: 'Turner' },
                { nombre: 'Bennedict', apellido: 'Mathurin' },
                { nombre: 'Aaron',     apellido: 'Nesmith' },
            ]
        },
        {
            nombre: 'Toronto Raptors', entrenador: 'Darko Rajakovic',
            jugadores: [
                { nombre: 'Scottie',   apellido: 'Barnes' },
                { nombre: 'RJ',        apellido: 'Barrett' },
                { nombre: 'Immanuel',  apellido: 'Quickley' },
                { nombre: 'Jakob',     apellido: 'Poeltl' },
                { nombre: 'Gradey',    apellido: 'Dick' },
            ]
        },
    ],
    'Sub-16': [
        {
            // Mismo club que en Sub-12: compite en dos categorías con planteles distintos
            nombre: 'Los Angeles Lakers', entrenador: 'Darvin Ham',
            jugadores: [
                { nombre: 'Bronny',    apellido: 'James' },
                { nombre: 'Max',       apellido: 'Christie' },
                { nombre: 'Jalen',     apellido: 'Hood-Schifino' },
                { nombre: 'Colin',     apellido: 'Castleton' },
                { nombre: 'Christian', apellido: 'Wood' },
            ]
        },
        {
            nombre: 'San Antonio Spurs', entrenador: 'Gregg Popovich',
            jugadores: [
                { nombre: 'Victor',    apellido: 'Wembanyama' },
                { nombre: 'Devin',     apellido: 'Vassell' },
                { nombre: 'Jeremy',    apellido: 'Sochan' },
                { nombre: 'Keldon',    apellido: 'Johnson' },
                { nombre: 'Tre',       apellido: 'Jones' },
            ]
        },
        {
            nombre: 'Cleveland Cavaliers', entrenador: 'J.B. Bickerstaff',
            jugadores: [
                { nombre: 'Donovan',   apellido: 'Mitchell' },
                { nombre: 'Darius',    apellido: 'Garland' },
                { nombre: 'Evan',      apellido: 'Mobley' },
                { nombre: 'Jarrett',   apellido: 'Allen' },
            ]
        },
        {
            nombre: 'Detroit Pistons', entrenador: 'Monty Williams',
            jugadores: [
                { nombre: 'Cade',      apellido: 'Cunningham' },
                { nombre: 'Jaden',     apellido: 'Ivey' },
                { nombre: 'Jalen',     apellido: 'Duren' },
                { nombre: 'Ausar',     apellido: 'Thompson' },
                { nombre: 'Isaiah',    apellido: 'Stewart' },
            ]
        },
    ],
    'Sub-18': [
        {
            // Mismo club que en Sub-12: compite en dos categorías con planteles distintos
            nombre: 'Boston Celtics', entrenador: 'Joe Mazzulla',
            jugadores: [
                { nombre: 'Payton',    apellido: 'Pritchard' },
                { nombre: 'Sam',       apellido: 'Hauser' },
                { nombre: 'Luke',      apellido: 'Kornet' },
                { nombre: 'Neemias',   apellido: 'Queta' },
                { nombre: 'Baylor',    apellido: 'Scheierman' },
            ]
        },
        {
            nombre: 'Denver Nuggets', entrenador: 'Michael Malone',
            jugadores: [
                { nombre: 'Nikola',    apellido: 'Jokic' },
                { nombre: 'Jamal',     apellido: 'Murray' },
                { nombre: 'Michael',   apellido: 'Porter Jr.' },
                { nombre: 'Aaron',     apellido: 'Gordon' },
                { nombre: 'Kentavious', apellido: 'Caldwell-Pope' },
            ]
        },
        {
            nombre: 'Houston Rockets', entrenador: 'Ime Udoka',
            jugadores: [
                { nombre: 'Jalen',     apellido: 'Green' },
                { nombre: 'Alperen',   apellido: 'Sengun' },
                { nombre: 'Fred',      apellido: 'VanVleet' },
                { nombre: 'Dillon',    apellido: 'Brooks' },
            ]
        },
        {
            nombre: 'Utah Jazz', entrenador: 'Will Hardy',
            jugadores: [
                { nombre: 'Lauri',     apellido: 'Markkanen' },
                { nombre: 'Walker',    apellido: 'Kessler' },
                { nombre: 'Collin',    apellido: 'Sexton' },
                { nombre: 'Keyonte',   apellido: 'George' },
                { nombre: 'John',      apellido: 'Collins' },
            ]
        },
    ],
    'Sub-21': [
        {
            nombre: 'Milwaukee Bucks', entrenador: 'Doc Rivers',
            jugadores: [
                { nombre: 'Giannis',   apellido: 'Antetokounmpo' },
                { nombre: 'Damian',    apellido: 'Lillard' },
                { nombre: 'Khris',     apellido: 'Middleton' },
                { nombre: 'Brook',     apellido: 'Lopez' },
                { nombre: 'Bobby',     apellido: 'Portis' },
            ]
        },
        {
            nombre: 'Brooklyn Nets', entrenador: 'Jordi Fernandez',
            jugadores: [
                { nombre: 'Mikal',     apellido: 'Bridges' },
                { nombre: 'Cam',       apellido: 'Thomas' },
                { nombre: 'Dennis',    apellido: 'Schroder' },
                { nombre: 'Trendon',   apellido: 'Watford' },
                { nombre: 'Ben',       apellido: 'Simmons' },
            ]
        },
        {
            nombre: 'New York Knicks', entrenador: 'Tom Thibodeau',
            jugadores: [
                { nombre: 'Jalen',     apellido: 'Brunson' },
                { nombre: 'Julius',    apellido: 'Randle' },
                { nombre: 'OG',        apellido: 'Anunoby' },
                { nombre: 'Josh',      apellido: 'Hart' },
            ]
        },
        {
            nombre: 'Philadelphia 76ers', entrenador: 'Nick Nurse',
            jugadores: [
                { nombre: 'Joel',      apellido: 'Embiid' },
                { nombre: 'Tyrese',    apellido: 'Maxey' },
                { nombre: 'Tobias',    apellido: 'Harris' },
                { nombre: 'Kelly',     apellido: 'Oubre Jr.' },
                { nombre: 'Paul',      apellido: 'George' },
            ]
        },
    ],
}

var LUGARES  = ['Gimnasio Municipal Norte', 'Polideportivo Sur', 'Club Atlético Central', 'Estadio Cubierto Este']
var HORARIOS = ['10:00', '12:00', '15:00', '17:00', '19:00']

function rn(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function score(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }

// ── Script ────────────────────────────────────────────────────────────────────

var reset = async function () {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('Conectado a MongoDB\n')

        // 1. Borrar todo
        await Promise.all([
            Partido.deleteMany({}),
            Jugador.deleteMany({}),
            Equipo.deleteMany({}),
            Temporada.deleteMany({}),
            Admin.deleteMany({}),
        ])
        console.log('✓ Base de datos limpia')

        // 2. Admin
        var hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10)
        await Admin.create({ usuario: process.env.ADMIN_USUARIO, email: process.env.ADMIN_EMAIL, password: hash, date: new Date() })
        console.log(`✓ Admin  →  usuario: ${process.env.ADMIN_USUARIO}  |  contraseña: ${process.env.ADMIN_PASSWORD}`)

        // 3. Temporadas
        var temp2025 = await Temporada.create({ nombre: 'Temporada 2025', anio: 2025, activa: false, date: new Date() })
        var temp2026 = await Temporada.create({ nombre: 'Temporada 2026', anio: 2026, activa: true,  date: new Date() })
        console.log('✓ Temporadas  →  2025 (histórica) | 2026 (activa)')

        // 4. Equipos y jugadores
        //    Por categoría: [0], [1] y [3] juegan el fixture (todos-contra-todos),
        //    [2]=equipo con jugadores insuficientes (demo validación mínimo 5,
        //    queda deliberadamente afuera del fixture).
        //    Algunos clubes (Lakers, Celtics) se repiten en dos categorías con
        //    planteles distintos: mismo Equipo, jugadores separados por categoria,
        //    para probar que partidos/clasificación filtran bien por categoría
        //    cuando un mismo equipo compite en más de una.
        var equiposPorCat = {}
        var equiposPorNombre = {}
        var CATEGORIAS = Object.keys(DATA)
        var totalEquipos = 0
        var totalJugadores = 0

        for (var cat of CATEGORIAS) {
            equiposPorCat[cat] = []
            for (var def of DATA[cat]) {
                var equipo = equiposPorNombre[def.nombre]
                if (!equipo) {
                    equipo = await Equipo.create({ nombre: def.nombre, entrenador: def.entrenador, date: new Date() })
                    equiposPorNombre[def.nombre] = equipo
                    totalEquipos++
                }
                equiposPorCat[cat].push(equipo)

                var jugadoresData = def.jugadores.map(j => ({
                    nombre: j.nombre, apellido: j.apellido,
                    categoria: cat, equipo: equipo._id, date: new Date()
                }))
                await Jugador.insertMany(jugadoresData)
                totalJugadores += jugadoresData.length
            }
        }
        console.log(`✓ Equipos: ${totalEquipos} (Lakers y Celtics compiten en 2 categorías)  |  Jugadores: ${totalJugadores}`)

        // Solo e1, e2 y e4 tienen garantizado el mínimo de 5 jugadores por
        // categoría que exige partido.service.js al crear un partido; e3
        // ("insuficiente") queda afuera del fixture a propósito, es el demo de
        // esa validación. Con esos 3 equipos armamos un todos-contra-todos:
        // cada par juega una única vez por temporada/categoría, tal como exige
        // la validación de fixture duplicado (temporada + categoria + ambos
        // sentidos local/visitante).
        function pares(equipos) {
            var [a, b, , d] = equipos // a=e1, b=e2, d=e4 (se salta e3)
            return [[a, b], [a, d], [b, d]]
        }

        function crearPartido(local, visitante, temporada, cat, fecha, estado) {
            var data = {
                equipoLocal: local._id, equipoVisitante: visitante._id,
                temporada: temporada._id,
                categoria: cat,
                fecha, horario: rn(HORARIOS), lugar: rn(LUGARES),
                estado,
                date: new Date()
            }
            if (estado === 'jugado') {
                var pL = score(60, 115), pV = score(60, 115)
                while (pL === pV) pV = score(60, 115)
                data.resultado = { puntosLocal: pL, puntosVisitante: pV }
            }
            return Partido.create(data)
        }

        // 5. Temporada 2025 (histórica) — todos-contra-todos entre e1, e2 y e4, todos jugados
        var count2025 = 0
        var fecha2025 = new Date('2025-04-01')

        for (var cat of CATEGORIAS) {
            for (var [local, visitante] of pares(equiposPorCat[cat])) {
                var fecha = new Date(fecha2025)
                fecha.setDate(fecha.getDate() + count2025 * 7)
                await crearPartido(local, visitante, temp2025, cat, fecha, 'jugado')
                count2025++
            }
        }
        console.log('✓ Temporada 2025: ' + count2025 + ' partidos jugados')

        // 6. Temporada 2026 (activa) — todos-contra-todos entre e1, e2 y e4:
        //    2 partidos ya jugados (fecha pasada, con resultado) y 1 programado
        //    a futuro por categoría, para tener datos de clasificación y de
        //    "próximos partidos" a la vez.
        var count2026jugados = 0
        var count2026programados = 0
        var fecha2026Jugados = new Date('2026-04-05')
        var fecha2026Programados = new Date('2026-08-15')

        for (var cat of CATEGORIAS) {
            var todosLosPares = pares(equiposPorCat[cat])
            var paresJugados = todosLosPares.slice(0, 2)
            var parProgramado = todosLosPares[2]

            for (var [local, visitante] of paresJugados) {
                var fecha = new Date(fecha2026Jugados)
                fecha.setDate(fecha.getDate() + count2026jugados * 7)
                await crearPartido(local, visitante, temp2026, cat, fecha, 'jugado')
                count2026jugados++
            }

            var fechaProg = new Date(fecha2026Programados)
            fechaProg.setDate(fechaProg.getDate() + count2026programados * 7)
            await crearPartido(parProgramado[0], parProgramado[1], temp2026, cat, fechaProg, 'programado')
            count2026programados++
        }
        var count2026 = count2026jugados + count2026programados
        console.log(`✓ Temporada 2026: ${count2026} partidos (${count2026jugados} jugados + ${count2026programados} programados)`)

        console.log('\n──────────────────────────────────────────────')
        console.log(`  Admin:      ${process.env.ADMIN_USUARIO} / ${process.env.ADMIN_PASSWORD}`)
        console.log('  Temporadas: 2025 (histórica) | 2026 (activa)')
        console.log(`  Equipos:    ${totalEquipos}  (Lakers y Celtics compiten en 2 categorías)`)
        console.log(`  Jugadores:  ${totalJugadores}`)
        console.log('  Partidos:   ' + (count2025 + count2026) + ' total')
        console.log('──────────────────────────────────────────────')
        console.log('  Equipo "de repuesto" para la demo (sin partidos, roster insuficiente):')
        for (var cat of CATEGORIAS) {
            var insuficiente = equiposPorCat[cat][2]
            console.log(`    ${cat}: "${insuficiente.nombre}" (4 jugadores)`)
        }
        console.log('──────────────────────────────────────────────\n')

        process.exit(0)
    } catch (e) {
        console.error('Error:', e.message)
        process.exit(1)
    }
}

reset()
