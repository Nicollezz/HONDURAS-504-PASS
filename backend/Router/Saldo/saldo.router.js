const express = require("express");
const router = express.Router();

const Usuario = require("../../Modelos/Roles/Usuario");
const Saldo_Actual = require("../../Modelos/Planes/Saldo_Actual");

// Obtener el saldo disponible de un Usuario
router.get("/obtenersaldo/:id_usuario", async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const usuarioSeleccionado = await Usuario.findByPk(id_usuario);

    if (!usuarioSeleccionado) {
      return res.status(404).json({ mensaje: "El usuario no fue encontrado" });
    }

    const saldoActual = await Saldo_Actual.findOne({
      where: { id_usuario },
    });

    if (!saldoActual) {
      res
        .status(404)
        .json({ mensaje: "El saldo del usuario no fue encontrado" });
      return;
    }

    res.status(200).json(saldoActual);
  } catch (error) {
    res.status(500).json({
      mensaje: "Ocurrio un error al intentar obtener el saldo del usuario",
      error: error.message,
    });
  }
});

module.exports = router;
