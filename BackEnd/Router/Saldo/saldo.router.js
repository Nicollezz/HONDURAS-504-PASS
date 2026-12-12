const express = require("express");
const router = express.Router();
const { authlogin } = require("../../automiddleware/autho_login");

const { Usuario, SaldoActual } = require("../../Modelos/Index/Index");

// Obtener el saldo disponible de un Usuario
router.get("/saldo/:id_usuario", authlogin, async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const usuarioSeleccionado = await Usuario.findByPk(id_usuario);

    if (!usuarioSeleccionado) {
      return res.status(404).json({ mensaje: "El usuario no fue encontrado" });
    }

    const saldoActual = await SaldoActual.findOne({
      where: { id_usuario },
      include: [
        {
          model: Usuario,
          as: "usuario",
        },
      ],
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
