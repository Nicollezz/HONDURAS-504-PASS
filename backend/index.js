const express = require('express');
const sequelize = require('./db/connection');
const Usuario = require('./Modelos/Usuario');
const Persona = require('./Modelos/Persona');
const RolUsuario = require('./Modelos/RolUsuario');
const Ruta = require('./Modelos/Ruta');
const Horario = require('./Modelos/Horario');
const EstadoServicio = require('./Modelos/EstadoServicio');
const { Op } = require('sequelize');
const Destino = require('./Modelos/Destino');
const Administrador = require('./Modelos/Administrador');
const Jornada = require('./Modelos/Jornada');
const UnidadTransporte = require('./Modelos/UnidadTransporte');
const UnidadRuta = require('./Modelos/UnidadRuta');



var cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

// ==========================================
// RELACIONES DE HORARIOS
// ==========================================

Horario.belongsTo(Ruta, {
    foreignKey: 'id_ruta',
    as: 'ruta'
});

Horario.belongsTo(Destino, {
    foreignKey: 'id_destino',
    as: 'destino'
});

Horario.belongsTo(EstadoServicio, {
    foreignKey: 'estado_servicio',
    as: 'estado'
});

Horario.belongsTo(Administrador, {
    foreignKey: 'id_admin',
    as: 'administrador'
});


// ==========================================
// RELACIONES DE JORNADAS
// ==========================================

Jornada.belongsTo(Horario, {
    foreignKey: 'id_horario',
    as: 'horario'
});

Jornada.belongsTo(UnidadTransporte, {
    foreignKey: 'id_unidad_transporte',
    as: 'unidad'
});

UnidadRuta.belongsTo(UnidadTransporte, {
    foreignKey: 'id_unidad_transporte',
    as: 'unidad'
});

UnidadRuta.belongsTo(Ruta, {
    foreignKey: 'id_ruta',
    as: 'ruta'
});

// ==========================================
// 1. INICIO DE SESIÓN (LOGIN)
// ==========================================
app.post('/login', async (req, res) => {
    try {
        const { correo_electronico, contrasena } = req.body;

        // Buscamos el usuario cruzando con PERSONA (por correo y cuenta activa) y Rol_Usuario
        const usuario = await Usuario.findOne({
            where: { contrasena: contrasena },
            include: [
                {
                    model: Persona,
                    as: 'persona',
                    where: { 
                        correo_electronico: correo_electronico,
                        estado_cuenta: true 
                    }
                },
                {
                    model: RolUsuario,
                    as: 'rol'
                }
            ]
        });

        if (!usuario) {
            return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos, o cuenta inactiva' });
        }

        // Devolvemos los datos del usuario y su rol (1=ADMIN, 2=OPERADOR, 3=USUARIO)
        res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            usuario: {
                id_usuario: usuario.id_usuario,
                id_persona: usuario.persona.id_persona,
                nombre: usuario.persona.nombre,
                apellido: usuario.persona.apellido,
                correo_electronico: usuario.persona.correo_electronico,
                id_rol_usuario: usuario.id_rol_usuario,
                nombre_rol: usuario.rol.nombre_rol
            }
        });

    } catch (error) {
        res.status(500).json({ error: 'Ocurrio un error: ' + error });
    }
});

// ==========================================
// 2. OBTENER ROLES (Para el select en Next.js)
// ==========================================
app.get('/roles', async (req, res) => {
    try {
        const roles = await RolUsuario.findAll();
        res.status(200).json(roles);
    } catch (error) {
        res.status(500).json({ error: 'Ocurrio un error: ' + error });
    }
});

// ==========================================
// 3. CRUD DE USUARIOS (CREATE, READ, UPDATE, DELETE)
// ==========================================

// READ: Listar usuarios activos
app.get('/usuario', async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({
            attributes: { exclude: ['contrasena'] }, // No enviamos la contraseña al listar
            include: [
                {
                    model: Persona,
                    as: 'persona',
                    where: { estado_cuenta: true }
                },
                {
                    model: RolUsuario,
                    as: 'rol'
                }
            ]
        });

        res.status(200).json(usuarios);

    } catch (error) {
        res.status(500).json({ error: 'Ocurrio un error: ' + error });
    }
});

// CREATE: Registrar nuevo usuario (Sirve tanto para el Registro público como para el Admin)
app.post('/usuario', async (req, res) => {
    const t = await sequelize.transaction();
    try {
        console.log(req.body);
        const { nombre, apellido, correo_electronico, telefono, fecha_nacimiento, contrasena, id_rol_usuario } = req.body;

        // 1. Insertar en PERSONA
        const nuevaPersona = await Persona.create({
            nombre,
            apellido,
            correo_electronico,
            telefono,
            fecha_nacimiento,
            fecha_registro: new Date(),
            estado_cuenta: true
        }, { transaction: t });

        // 2. Insertar en Usuario (si no viene rol, por defecto es 3 = USUARIO)
        await Usuario.create({
            id_persona: nuevaPersona.id_persona,
            id_rol_usuario: id_rol_usuario || 3,
            contrasena: contrasena
        }, { transaction: t });

        await t.commit();
        res.status(200).json({ mensaje: 'Usuario agregado correctamente' });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Ocurrio un error: ' + error });
    }
});

// UPDATE: Actualizar datos personales, rol o contraseña
app.put('/usuario/:id_usuario', async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { nombre, apellido, correo_electronico, telefono, fecha_nacimiento, id_rol_usuario, contrasena } = req.body;

        const usuarioEncontrado = await Usuario.findByPk(req.params.id_usuario);

        if (!usuarioEncontrado) {
            await t.rollback();
            return res.status(400).json({ mensaje: 'No se actualizo, usuario no encontrado' });
        }

        // Actualizar tabla PERSONA
        await Persona.update({
            nombre,
            apellido,
            correo_electronico,
            telefono,
            fecha_nacimiento
        }, {
            where: { id_persona: usuarioEncontrado.id_persona },
            transaction: t
        });

        // Preparar datos a actualizar en Usuario
        const datosUsuario = {};
        if (id_rol_usuario) datosUsuario.id_rol_usuario = id_rol_usuario;
        if (contrasena) datosUsuario.contrasena = contrasena;

        if (Object.keys(datosUsuario).length > 0) {
            await Usuario.update(datosUsuario, {
                where: { id_usuario: req.params.id_usuario },
                transaction: t
            });
        }

        await t.commit();
        res.status(200).json({ mensaje: 'Usuario actualizado correctamente' });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: 'Ocurrio un error: ' + error });
    }
});

// DELETE: Borrado lógico (desactiva estado_cuenta en PERSONA)
app.delete('/usuario/:id_usuario', async (req, res) => {
    try {
        const usuarioEncontrado = await Usuario.findByPk(req.params.id_usuario);

        if (!usuarioEncontrado) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        const [updated] = await Persona.update(
            { estado_cuenta: false },
            { where: { id_persona: usuarioEncontrado.id_persona } }
        );

        if (updated) {
            res.status(200).send({ mensaje: 'Usuario eliminado correctamente' });
        } else {
            res.status(404).json({ error: 'Usuario no encontrado' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar usuario: ' + error });
    }
});


// ==========================================
// 4. CRUD DE RUTAS
// ==========================================

// READ: Listar todas las rutas
app.get('/ruta', async (req, res) => {
    try {
        const rutas = await Ruta.findAll();

        res.status(200).json(rutas);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});


// CREATE: Registrar una nueva ruta
app.post('/ruta', async (req, res) => {
    try {
        const { nombre_ruta } = req.body;

        // Validar el nombre de la ruta
        if (typeof nombre_ruta !== 'string' ||
            nombre_ruta.trim() === '' ||
            nombre_ruta.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre de la ruta no es valido'
            });
        }

        // Verificar si la ruta ya existe
        const rutaExistente = await Ruta.findOne({
            where: {
                nombre_ruta: nombre_ruta.trim().toUpperCase()
            }
        });

        if (rutaExistente) {
            return res.status(409).json({
                mensaje: 'La ruta ya existe'
            });
        }

        // Crear la nueva ruta
        const nuevaRuta = await Ruta.create({
            nombre_ruta: nombre_ruta.trim().toUpperCase(),
            ruta_activa: true
        });

        res.status(201).json({
            mensaje: 'Ruta agregada correctamente',
            ruta: nuevaRuta
        });

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});







// UPDATE: Actualizar una ruta existente
app.put('/ruta/:id_ruta', async (req, res) => {
    try {
        const { nombre_ruta } = req.body;

        const rutaEncontrada = await Ruta.findByPk(
            req.params.id_ruta
        );

        if (!rutaEncontrada) {
            return res.status(404).json({
                mensaje: 'Ruta no encontrada'
            });
        }

        // Validar el nombre
        if (typeof nombre_ruta !== 'string' ||
            nombre_ruta.trim() === '' ||
            nombre_ruta.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre de la ruta no es valido'
            });
        }

        // Verificar si existe otra ruta con el mismo nombre
        const rutaExistente = await Ruta.findOne({
            where: {
                nombre_ruta: nombre_ruta.trim().toUpperCase()
            }
        });

        if (rutaExistente &&
            rutaExistente.id_ruta !== rutaEncontrada.id_ruta) {
            return res.status(409).json({
                mensaje: 'Ya existe una ruta con ese nombre'
            });
        }

        await rutaEncontrada.update({
            nombre_ruta: nombre_ruta.trim().toUpperCase()
        });

        res.status(200).json({
            mensaje: 'Ruta actualizada correctamente',
            ruta: rutaEncontrada
        });

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});



// DELETE: Desactivar ruta y cancelar horarios
app.delete('/ruta/:id_ruta', async (req, res) => {
    try {
        const resultado = await sequelize.transaction(async (t) => {

            // Buscar la ruta
            const rutaEncontrada = await Ruta.findByPk(
                req.params.id_ruta,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!rutaEncontrada) {
                return null;
            }

            // Buscar el estado CANCELADA
            const estadoCancelado = await EstadoServicio.findOne({
                where: {
                    nombre_estado_servicio: 'CANCELADA'
                },
                transaction: t
            });

            if (!estadoCancelado) {
                throw new Error('No existe el estado CANCELADA');
            }

            // Desactivar la ruta
            await rutaEncontrada.update({
                ruta_activa: false
            }, {
                transaction: t
            });

            // Cancelar horarios asociados
            const [horariosCancelados] = await Horario.update({
                estado_servicio: estadoCancelado.estado_servicio
            }, {
                where: {
                    id_ruta: rutaEncontrada.id_ruta,
                    estado_servicio: {
                        [Op.in]: [1, 2, 4]
                    }
                },
                transaction: t
            });

            return {
                mensaje: 'Ruta desactivada correctamente',
                horarios_cancelados: horariosCancelados,
                ruta: rutaEncontrada
            };
        });

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Ruta no encontrada'
            });
        }

        res.status(200).json(resultado);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});



// ==========================================
// 5. CATALOGOS PARA HORARIOS
// ==========================================

// Obtener destinos
app.get('/destinos', async (req, res) => {
    try {
        const destinos = await Destino.findAll();

        res.status(200).json(destinos);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});



// Obtener estados de servicio
app.get('/estados-servicio', async (req, res) => {
    try {
        const estados = await EstadoServicio.findAll();

        res.status(200).json(estados);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});


// ==========================================
// 6. CRUD DE HORARIOS
// ==========================================

// READ: Listar todos los horarios
app.get('/horario', async (req, res) => {
    try {
        const horarios = await Horario.findAll({
            include: [
                {
                    model: Ruta,
                    as: 'ruta'
                },
                {
                    model: Destino,
                    as: 'destino'
                },
                {
                    model: EstadoServicio,
                    as: 'estado'
                }
            ]
        });

        res.status(200).json(horarios);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});


// CREATE: Registrar un nuevo horario
app.post('/horario', async (req, res) => {
    try {
        const {
            precio,
            fecha_laboral,
            id_destino,
            id_ruta
        } = req.body;

        // Validar campos obligatorios
        if (!precio || !fecha_laboral || !id_destino || !id_ruta) {
            return res.status(400).json({
                mensaje: 'Complete todos los campos obligatorios'
            });
        }

        // Validar precio
        if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(precio)) ||
            Number(precio) <= 0) {
            return res.status(400).json({
                mensaje: 'El precio debe ser mayor que cero y tener hasta dos decimales'
            });
        }

        // Validar fecha laboral
        const fecha = new Date(fecha_laboral);

        if (typeof fecha_laboral !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha_laboral) ||
            isNaN(fecha.getTime()) ||
            fecha.toISOString().split('T')[0] !== fecha_laboral) {
            return res.status(400).json({
                mensaje: 'La fecha laboral no es valida'
            });
        }

        const resultado = await sequelize.transaction(async (t) => {

            // Buscar la ruta
            const rutaEncontrada = await Ruta.findByPk(id_ruta, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (!rutaEncontrada || !rutaEncontrada.ruta_activa) {
                return {
                    status: 409,
                    mensaje: 'La ruta no existe o esta desactivada'
                };
            }

            // Buscar el destino
            const destinoEncontrado = await Destino.findByPk(
                id_destino,
                { transaction: t }
            );

            if (!destinoEncontrado) {
                return {
                    status: 404,
                    mensaje: 'Destino no encontrado'
                };
            }

            // Buscar al administrador interno
            const administrador = await Administrador.findOne({
                where: {
                    id_rol_usuario: 1
                },
                transaction: t
            });

            if (!administrador) {
                return {
                    status: 404,
                    mensaje: 'Administrador no encontrado'
                };
            }

            // Buscar el estado PENDIENTE
            const estadoPendiente = await EstadoServicio.findOne({
                where: {
                    nombre_estado_servicio: 'PENDIENTE'
                },
                transaction: t
            });

            if (!estadoPendiente) {
                throw new Error('No existe el estado PENDIENTE');
            }

            // Crear el horario
            const nuevoHorario = await Horario.create({
                precio,
                fecha_laboral,
                id_admin: administrador.id_admin,
                id_destino,
                id_ruta,
                estado_servicio: estadoPendiente.estado_servicio
            }, {
                transaction: t
            });

            return {
                status: 201,
                mensaje: 'Horario agregado correctamente',
                horario: nuevoHorario
            };
        });

        res.status(resultado.status).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Ocurrio un error al crear el horario'
        });
    }
});




// UPDATE: Actualizar un horario existente
app.put('/horario/:id_horario', async (req, res) => {
    try {
        const {
            precio,
            fecha_laboral,
            id_destino,
            id_ruta
        } = req.body;

        // Validar campos obligatorios
        if (!precio || !fecha_laboral || !id_destino || !id_ruta) {
            return res.status(400).json({
                mensaje: 'Complete todos los campos obligatorios'
            });
        }

        // Validar precio
        if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(precio)) ||
            Number(precio) <= 0) {
            return res.status(400).json({
                mensaje: 'El precio no es valido'
            });
        }

        // Validar fecha laboral
        const fecha = new Date(fecha_laboral);

        if (typeof fecha_laboral !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha_laboral) ||
            isNaN(fecha.getTime()) ||
            fecha.toISOString().split('T')[0] !== fecha_laboral) {
            return res.status(400).json({
                mensaje: 'La fecha laboral no es valida'
            });
        }

        const resultado = await sequelize.transaction(async (t) => {

            // Verificar que la ruta este activa
            const rutaEncontrada = await Ruta.findByPk(id_ruta, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (!rutaEncontrada || !rutaEncontrada.ruta_activa) {
                return {
                    status: 409,
                    mensaje: 'La ruta no existe o esta desactivada'
                };
            }

            // Buscar el horario
            const horarioEncontrado = await Horario.findByPk(
                req.params.id_horario,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!horarioEncontrado) {
                return {
                    status: 404,
                    mensaje: 'Horario no encontrado'
                };
            }

            // Solo permitir editar horarios pendientes
            if (horarioEncontrado.estado_servicio !== 4) {
                return {
                    status: 409,
                    mensaje: 'Solo se pueden editar horarios pendientes'
                };
            }

            // Verificar que el destino exista
            const destinoEncontrado = await Destino.findByPk(
                id_destino,
                { transaction: t }
            );

            if (!destinoEncontrado) {
                return {
                    status: 404,
                    mensaje: 'Destino no encontrado'
                };
            }

            // Actualizar el horario
            await horarioEncontrado.update({
                precio,
                fecha_laboral,
                id_destino,
                id_ruta
            }, {
                transaction: t
            });

            return {
                status: 200,
                mensaje: 'Horario actualizado correctamente',
                horario: horarioEncontrado
            };
        });

        res.status(resultado.status).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Ocurrio un error al actualizar el horario'
        });
    }
});



// DELETE: Cancelar un horario
app.delete('/horario/:id_horario', async (req, res) => {
    try {
        const resultado = await sequelize.transaction(async (t) => {

            // Buscar el horario
            const horarioEncontrado = await Horario.findByPk(
                req.params.id_horario,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!horarioEncontrado) {
                return {
                    status: 404,
                    mensaje: 'Horario no encontrado'
                };
            }

            // Validar si ya esta cancelado
            if (horarioEncontrado.estado_servicio === 3) {
                return {
                    status: 409,
                    mensaje: 'El horario ya esta cancelado'
                };
            }

            // Proteger los horarios completados
            if (horarioEncontrado.estado_servicio === 5) {
                return {
                    status: 409,
                    mensaje: 'No se puede cancelar un horario completado'
                };
            }

            // Buscar el estado CANCELADA
            const estadoCancelado = await EstadoServicio.findOne({
                where: {
                    nombre_estado_servicio: 'CANCELADA'
                },
                transaction: t
            });

            if (!estadoCancelado) {
                throw new Error('No existe el estado CANCELADA');
            }

            // Cancelar el horario
            await horarioEncontrado.update({
                estado_servicio: estadoCancelado.estado_servicio
            }, {
                transaction: t
            });

            return {
                status: 200,
                mensaje: 'Horario cancelado correctamente',
                horario: horarioEncontrado
            };
        });

        res.status(resultado.status).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Ocurrio un error al cancelar el horario'
        });
    }
});



// ==========================================
// 7. CATALOGOS PARA JORNADAS
// ==========================================

// Obtener unidades de transporte
app.get('/unidades-transporte', async (req, res) => {
    try {
        const unidades = await UnidadTransporte.findAll();

        res.status(200).json(unidades);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});

// Obtener las unidades asignadas a cada ruta
app.get('/unidades-ruta', async (req, res) => {
    try {
        const unidades = await UnidadRuta.findAll({
            include: [
                {
                    model: UnidadTransporte,
                    as: 'unidad'
                },
                {
                    model: Ruta,
                    as: 'ruta'
                }
            ]
        });

        res.status(200).json(unidades);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});

// ==========================================
// 8. CRUD DE JORNADAS
// ==========================================

// READ: Listar todas las jornadas
app.get('/jornada', async (req, res) => {
    try {
        const jornadas = await Jornada.findAll({
            include: [
                {
                    model: Horario,
                    as: 'horario',
                    include: [
                        {
                            model: Ruta,
                            as: 'ruta'
                        },
                        {
                            model: Destino,
                            as: 'destino'
                        },
                        {
                            model: EstadoServicio,
                            as: 'estado'
                        }
                    ]
                },
                {
                    model: UnidadTransporte,
                    as: 'unidad'
                }
            ]
        });

        res.status(200).json(jornadas);

    } catch (error) {
        res.status(500).json({
            error: 'Ocurrio un error: ' + error
        });
    }
});

// CREATE: Registrar una nueva jornada
app.post('/jornada', async (req, res) => {
    try {
        const {
            hora_entrada,
            hora_salida,
            id_horario,
            id_unidad_transporte
        } = req.body;

        // Validar campos obligatorios
        if (!hora_entrada || !hora_salida ||
            !id_horario || !id_unidad_transporte) {

            return res.status(400).json({
                mensaje: 'Complete todos los campos obligatorios'
            });
        }

        // Validar formato de las horas
        const formatoHora = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

        if (!formatoHora.test(hora_entrada) ||
            !formatoHora.test(hora_salida)) {

            return res.status(400).json({
                mensaje: 'El formato de las horas no es valido'
            });
        }

        // Normalizar las horas
        const entrada = hora_entrada.length === 5
            ? hora_entrada + ':00'
            : hora_entrada;

        const salida = hora_salida.length === 5
            ? hora_salida + ':00'
            : hora_salida;

        if (salida <= entrada) {
            return res.status(400).json({
                mensaje: 'La hora de salida debe ser posterior a la hora de entrada'
            });
        }

        const resultado = await sequelize.transaction(async (t) => {

            // Buscar la unidad de transporte
            const unidad = await UnidadTransporte.findByPk(
                id_unidad_transporte,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!unidad) {
                return {
                    status: 404,
                    mensaje: 'Unidad de transporte no encontrada'
                };
            }

            // Buscar el horario
            const horario = await Horario.findByPk(
                id_horario,
                { transaction: t }
            );

            if (!horario) {
                return {
                    status: 404,
                    mensaje: 'Horario no encontrado'
                };
            }

            // Verificar que la ruta este activa
            const ruta = await Ruta.findByPk(horario.id_ruta, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (!ruta || !ruta.ruta_activa) {
                return {
                    status: 409,
                    mensaje: 'La ruta esta desactivada'
                };
            }

            // Comprobar nuevamente el horario
            const horarioActual = await Horario.findByPk(
                id_horario,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!horarioActual ||
                horarioActual.id_ruta !== ruta.id_ruta ||
                horarioActual.estado_servicio !== 4) {

                return {
                    status: 409,
                    mensaje: 'El horario debe estar pendiente y disponible'
                };
            }

            // Verificar asignacion de la unidad a la ruta
            const unidadAsignada = await UnidadRuta.findOne({
                where: {
                    id_unidad_transporte,
                    id_ruta: horarioActual.id_ruta
                },
                transaction: t
            });

            if (!unidadAsignada) {
                return {
                    status: 409,
                    mensaje: 'La unidad no esta asignada a esta ruta'
                };
            }

            // Verificar jornadas superpuestas
            const jornadaExistente = await Jornada.findOne({
                where: {
                    id_unidad_transporte,
                    hora_entrada: {
                        [Op.lt]: salida
                    },
                    hora_salida: {
                        [Op.gt]: entrada
                    }
                },
                include: [
                    {
                        model: Horario,
                        as: 'horario',
                        required: true,
                        where: {
                            fecha_laboral: horarioActual.fecha_laboral,
                            estado_servicio: {
                                [Op.ne]: 3
                            }
                        }
                    }
                ],
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (jornadaExistente) {
                return {
                    status: 409,
                    mensaje: 'La unidad ya tiene una jornada en ese intervalo de tiempo'
                };
            }

            // Registrar la jornada
            const nuevaJornada = await Jornada.create({
                hora_entrada: entrada,
                hora_salida: salida,
                id_horario,
                id_unidad_transporte
            }, {
                transaction: t
            });

            return {
                status: 201,
                mensaje: 'Jornada agregada correctamente',
                jornada: nuevaJornada
            };
        });

        res.status(resultado.status).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Ocurrio un error al crear la jornada'
        });
    }
});


// UPDATE: Actualizar una jornada
app.put('/jornada/:id_jornada', async (req, res) => {
    try {
        const {
            hora_entrada,
            hora_salida,
            id_unidad_transporte
        } = req.body;

        // Validar campos obligatorios
        if (!hora_entrada || !hora_salida ||
            !id_unidad_transporte) {

            return res.status(400).json({
                mensaje: 'Complete todos los campos obligatorios'
            });
        }

        // Validar formato de las horas
        const formatoHora = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

        if (!formatoHora.test(hora_entrada) ||
            !formatoHora.test(hora_salida)) {

            return res.status(400).json({
                mensaje: 'El formato de las horas no es valido'
            });
        }

        const entrada = hora_entrada.length === 5
            ? hora_entrada + ':00'
            : hora_entrada;

        const salida = hora_salida.length === 5
            ? hora_salida + ':00'
            : hora_salida;

        if (salida <= entrada) {
            return res.status(400).json({
                mensaje: 'La hora de salida debe ser posterior a la hora de entrada'
            });
        }

        const resultado = await sequelize.transaction(async (t) => {

            // Buscar la jornada
            const jornada = await Jornada.findByPk(
                req.params.id_jornada,
                { transaction: t }
            );

            if (!jornada) {
                return {
                    status: 404,
                    mensaje: 'Jornada no encontrada'
                };
            }

            // Verificar la unidad de transporte
            const unidad = await UnidadTransporte.findByPk(
                id_unidad_transporte,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!unidad) {
                return {
                    status: 404,
                    mensaje: 'Unidad de transporte no encontrada'
                };
            }

            // Buscar el horario asociado
            const horario = await Horario.findByPk(
                jornada.id_horario,
                { transaction: t }
            );

            if (!horario) {
                return {
                    status: 404,
                    mensaje: 'Horario no encontrado'
                };
            }

            // Verificar la ruta
            const ruta = await Ruta.findByPk(
                horario.id_ruta,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!ruta || !ruta.ruta_activa) {
                return {
                    status: 409,
                    mensaje: 'La ruta esta desactivada'
                };
            }

            // Verificar el estado actual del horario
            const horarioActual = await Horario.findByPk(
                jornada.id_horario,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!horarioActual ||
                horarioActual.id_ruta !== ruta.id_ruta ||
                horarioActual.estado_servicio !== 4) {

                return {
                    status: 409,
                    mensaje: 'Solo se pueden editar jornadas de horarios pendientes'
                };
            }

            const jornadaActual = await Jornada.findByPk(
                req.params.id_jornada,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!jornadaActual) {
                return {
                    status: 404,
                    mensaje: 'Jornada no encontrada'
                };
            }

            // Verificar asignacion de unidad
            const unidadAsignada = await UnidadRuta.findOne({
                where: {
                    id_unidad_transporte,
                    id_ruta: horarioActual.id_ruta
                },
                transaction: t
            });

            if (!unidadAsignada) {
                return {
                    status: 409,
                    mensaje: 'La unidad no esta asignada a esta ruta'
                };
            }

            // Verificar horas superpuestas
            const jornadaExistente = await Jornada.findOne({
                where: {
                    id_jornada: {
                        [Op.ne]: jornadaActual.id_jornada
                    },
                    id_unidad_transporte,
                    hora_entrada: {
                        [Op.lt]: salida
                    },
                    hora_salida: {
                        [Op.gt]: entrada
                    }
                },
                include: [
                    {
                        model: Horario,
                        as: 'horario',
                        required: true,
                        where: {
                            fecha_laboral: horarioActual.fecha_laboral,
                            estado_servicio: {
                                [Op.ne]: 3
                            }
                        }
                    }
                ],
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (jornadaExistente) {
                return {
                    status: 409,
                    mensaje: 'La unidad ya tiene una jornada en ese intervalo de tiempo'
                };
            }

            // Actualizar la jornada
            await jornadaActual.update({
                hora_entrada: entrada,
                hora_salida: salida,
                id_unidad_transporte
            }, {
                transaction: t
            });

            return {
                status: 200,
                mensaje: 'Jornada actualizada correctamente',
                jornada: jornadaActual
            };
        });

        res.status(resultado.status).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Ocurrio un error al actualizar la jornada'
        });
    }
});


// DELETE: Eliminar una jornada pendiente
app.delete('/jornada/:id_jornada', async (req, res) => {
    try {
        const resultado = await sequelize.transaction(async (t) => {

            // Buscar la jornada
            const jornada = await Jornada.findByPk(
                req.params.id_jornada,
                { transaction: t }
            );

            if (!jornada) {
                return {
                    status: 404,
                    mensaje: 'Jornada no encontrada'
                };
            }

            // Buscar el horario asociado
            const horario = await Horario.findByPk(
                jornada.id_horario,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!horario) {
                return {
                    status: 404,
                    mensaje: 'Horario no encontrado'
                };
            }

            // Solo eliminar jornadas de horarios pendientes
            if (horario.estado_servicio !== 4) {
                return {
                    status: 409,
                    mensaje: 'Solo se pueden eliminar jornadas de horarios pendientes'
                };
            }

            // Comprobar que la jornada siga existiendo
            const jornadaActual = await Jornada.findByPk(
                req.params.id_jornada,
                {
                    transaction: t,
                    lock: t.LOCK.UPDATE
                }
            );

            if (!jornadaActual) {
                return {
                    status: 404,
                    mensaje: 'Jornada no encontrada'
                };
            }

            // Eliminar la jornada
            await jornadaActual.destroy({
                transaction: t
            });

            return {
                status: 200,
                mensaje: 'Jornada eliminada correctamente'
            };
        });

        res.status(resultado.status).json(resultado);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Ocurrio un error al eliminar la jornada'
        });
    }
});

app.listen(5000, () => {
    console.log('Aplicacion ejecutando en puerto 5000');
});