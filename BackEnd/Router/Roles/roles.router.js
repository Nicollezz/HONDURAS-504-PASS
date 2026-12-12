const express = require("express");
const router = express.Router();
const { authlogin, isAdmin } = require("../../automiddleware/autho_login");

const { RolUsuario } = require("../../Modelos/Index/Index");

// 2. Consultar ROLES (Para el select en Next.js)
router.get("/rolusuario", authlogin, isAdmin, async (req, res) => {
  try {
    const roles = await RolUsuario.findAll();
    res.status(200).json(roles);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener los roles ",
      error: error.message,
    });
  }
});

//Conseguir los roles por id_rol_usuario
router.get(
  "/rolusuario/:id_rol_usuario",
  authlogin,
  isAdmin,
  async (req, res) => {
    try {
      const id_rol_usuario = Number(req.params.id_rol_usuario);

      if (!Number.isInteger(id_rol_usuario) || id_rol_usuario <= 0) {
        return res
          .status(400)
          .json({ mensaje: "El numero de rol tiene que ser un numero valido" });
      }

      const rolusuarioSeleccionado = await RolUsuario.findByPk(id_rol_usuario);

      if (!rolusuarioSeleccionado) {
        return res
          .status(404)
          .json({ mensaje: "El rol usuario seleccionado no fue encontrado" });
      }

      res.status(200).json(rolusuarioSeleccionado);
    } catch (error) {
      res.status(500).json({
        message: "Ocurrio un error al intentar el rol seleccionado ",
        error: error.message,
      });
    }
  },
);

module.exports = router;
