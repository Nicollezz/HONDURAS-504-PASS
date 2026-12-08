const express = require("express");
const router = express.Router();
const sequelize = require("../../db/connection");
const bcrypt = require("bcrypt");

const Usuario = require("../../Modelos/Roles/Usuario");
const RolUsuario = require("../../Modelos/Roles/RolUsuario");
const Persona = require("../../Modelos/Roles/Persona");

// READ: Listar usuarios activos
router.get("/usuario", async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      where: { estado_cuenta: true },
      attributes: { exclude: ["contrasena_hash"] }, // No enviamos la contraseña al listar
      include: [
        {
          model: Persona,
          as: "persona",
        },
        {
          model: RolUsuario,
          as: "rol",
        },
      ],
    });

    res.status(200).json(usuarios);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener los usuarios ",
      error: error.message,
    });
  }
});

// CREATE: Registrar nuevo usuario (Sirve tanto para el Registro público como para el Admin)
router.post("/usuario", async (req, res) => {
  let Proceso;
  try {
    const {
      nombre,
      segundo_nombre,
      apellido,
      segundo_apellido,
      telefono,
      correo_electronico,
      contrasena,
      fecha_nacimiento,
      id_rol_usuario,
    } = req.body;

    if (!contrasena || contrasena.trim().length < 8) {
      return res.status(400).json({
        mensaje: "La contraseña ingresada no cumple con los requisitos.",
      });
    }

    Proceso = await sequelize.transaction();

    // 1. Insertar en PERSONA
    const nuevaPersona = await Persona.create(
      {
        nombre,
        segundo_nombre,
        apellido,
        segundo_apellido,
        telefono,
        correo_electronico,
        fecha_nacimiento,
        fecha_registro: new Date(),
      },
      { transaction: Proceso },
    );

    const saltRounds = 10;
    const contrasenacriptada = await bcrypt.hash(contrasena, saltRounds);

    // 2. Insertar en Usuario (si no viene rol, por defecto es 3 = USUARIO)
    await Usuario.create(
      {
        id_persona: nuevaPersona.id_persona,
        id_rol_usuario: id_rol_usuario || 3,
        contrasena_hash: contrasenacriptada,
      },
      { transaction: Proceso },
    );

    await Proceso.commit();
    res.status(201).json({ mensaje: "Usuario agregado correctamente" });
  } catch (error) {
    if (Proceso && !Proceso.finished) {
      await Proceso.rollback();
    }

    res.status(500).json({ error: "Ocurrio un error: " + error });
  }
});

// UPDATE: Actualizar datos personales, rol o contraseña
router.put("/usuario/:id_usuario", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      nombre,
      apellido,
      correo_electronico,
      telefono,
      fecha_nacimiento,
      id_rol_usuario,
      contrasena,
    } = req.body;

    const usuarioEncontrado = await Usuario.findByPk(req.params.id_usuario);

    if (!usuarioEncontrado) {
      await t.rollback();
      return res
        .status(400)
        .json({ mensaje: "No se actualizo, usuario no encontrado" });
    }

    // Actualizar tabla PERSONA
    await Persona.update(
      {
        nombre,
        apellido,
        correo_electronico,
        telefono,
        fecha_nacimiento,
      },
      {
        where: { id_persona: usuarioEncontrado.id_persona },
        transaction: t,
      },
    );

    // Preparar datos a actualizar en Usuario
    const datosUsuario = {};
    if (id_rol_usuario) datosUsuario.id_rol_usuario = id_rol_usuario;

    if (contrasena)
      datosUsuario.contrasena_hash = await bcrypt.hash(contrasena, 10);

    if (Object.keys(datosUsuario).length > 0) {
      await Usuario.update(datosUsuario, {
        where: { id_usuario: req.params.id_usuario },
        transaction: t,
      });
    }

    await t.commit();
    res.status(200).json({ mensaje: "Usuario actualizado correctamente" });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: "Ocurrio un error: " + error });
  }
});

// DELETE: Borrado lógico (desactiva estado_cuenta en PERSONA)
router.delete("/usuario/:id_usuario", async (req, res) => {
  try {
    const usuarioEncontrado = await Usuario.findByPk(req.params.id_usuario);

    if (!usuarioEncontrado) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const [updated] = await Persona.update(
      { estado_cuenta: false },
      { where: { id_persona: usuarioEncontrado.id_persona } },
    );

    if (updated) {
      res.status(200).send({ mensaje: "Usuario eliminado correctamente" });
    } else {
      res.status(404).json({ error: "Usuario no encontrado" });
    }
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar usuario: " + error });
  }
});

module.exports = router;
