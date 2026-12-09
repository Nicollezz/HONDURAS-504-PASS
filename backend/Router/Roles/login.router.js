const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwtoken = require("jsonwebtoken");

const Usuario = require("../../Modelos/Roles/Usuario");
const Persona = require("../../Modelos/Roles/Persona");
const RolUsuario = require("../../Modelos/Roles/RolUsuario");

router.post("/login", async (req, res) => {
  try {
    const { correo_electronico, contrasena } = req.body;

    // Buscamos el usuario cruzando con PERSONA (por correo y cuenta activa) y Rol_Usuario
    const usuario = await Usuario.findOne({
      where: {
        estado_cuenta: true,
      },
      include: [
        {
          model: Persona,
          as: "persona",
          where: {
            correo_electronico,
          },
        },
        {
          model: RolUsuario,
          as: "rol",
        },
      ],
    });

    if (!usuario) {
      return res.status(401).json({
        mensaje: "Correo o contraseña incorrectos, o cuenta inactiva",
      });
    }

    const contrasenaValida = await bcrypt.compare(
      contrasena,
      usuario.contrasena_hash,
    );

    if (!contrasenaValida) {
      return res.status(401).json({
        mensaje: "Credenciales ingresadas no son correctas",
      });
    }

    const token = jwtoken.sign(
      {
        id_usuario: usuario.id_usuario,
        id_persona: usuario.persona.id_persona,
        id_rol_usuario: usuario.id_rol_usuario,
        nombre_rol: usuario.rol.nombre_rol,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_ExpirationIn,
      },
    );

    // Devolvemos los datos del usuario y su rol (1=ADMIN, 2=OPERADOR, 3=USUARIO)
    res.status(200).json({
      mensaje: "Inicio de sesión exitoso",
      usuario: {
        id_usuario: usuario.id_usuario,
        id_persona: usuario.persona.id_persona,
        nombre: usuario.persona.nombre,
        segundo_nombre: usuario.persona.segundo_nombre,
        apellido: usuario.persona.apellido,
        segundo_apellido: usuario.persona.segundo_apellido,
        telefono: usuario.persona.telefono,
        correo_electronico: usuario.persona.correo_electronico,
        id_rol_usuario: usuario.id_rol_usuario,
        nombre_rol: usuario.rol.nombre_rol,
      },
      token: token,
    });
  } catch (error) {
    res.status(500).json({ error: "Ocurrio un error: " + error });
  }
});

module.exports = router;
