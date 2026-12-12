const express = require("express");
const router = express.Router();
const { authlogin, isAdmin } = require("../../automiddleware/autho_login");

const {
  Transaccion,
  Usuario,
  PlanCompra,
  MetodoPago,
  EstadoTransaccion,
  NombrePlan,
} = require("../../Modelos/Index/Index");

// Consultar todas las transacciones de los usuarios registrados
router.get("/transacciones", authlogin, isAdmin, async (req, res) => {
  try {
    const consultarTransacciones = await Transaccion.findAll({
      include: [
        {
          model: PlanCompra,
          as: "plancompra",
        },
        {
          model: MetodoPago,
          as: "metodopago",
        },
        {
          model: EstadoTransaccion,
          as: "estadotransaccion",
        },
      ],
      order: [["fecha_transaccion", "DESC"]],
    });

    res.status(200).json(consultarTransacciones);
  } catch (error) {
    res.status(500).json({
      error: "Ocurrio un error al intentar obtener las transacciones" + error,
    });
  }
});

// Consultar todas las transacciones del usuario seleccionado
router.get("/transacciones/usuario/", authlogin, async (req, res) => {
  try {
    const id_usuario = req.user.id_usuario;

    const usuarioSeleccionado = await Usuario.findOne({
      where: { id_usuario: id_usuario },
    });

    if (!usuarioSeleccionado) {
      return res
        .status(404)
        .json({ mensaje: "El usuario buscado no fue encontrado" });
    }

    const consultarTransaccion = await Transaccion.findAll({
      include: [
        {
          model: PlanCompra,
          as: "plancompra",
          where: { id_usuario },
          required: true,
          include: [
            {
              model: NombrePlan,
              as: "nombreplan",
            },
          ],
        },
        {
          model: MetodoPago,
          as: "metodopago",
        },
        {
          model: EstadoTransaccion,
          as: "estadotransaccion",
        },
      ],
      order: [["fecha_transaccion", "DESC"]],
    });

    res.status(200).json(consultarTransaccion);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener las transacciones",
      error: error.message,
    });
  }
});

// Consultar las transacciones por el id_transaccion
router.get("/transacciones/:id_transaccion", authlogin, async (req, res) => {
  try {
    const { id_transaccion } = req.params;

    if (!id_transaccion) {
      return res.status(400).json({
        message: "El id de la transaccion es invalido",
      });
    }

    const transaccionSeleccionada = await Transaccion.findOne({
      where: { id_transaccion: id_transaccion },
      include: [
        {
          model: PlanCompra,
          as: "plancompra",
        },
      ],
    });

    if (!transaccionSeleccionada) {
      return res.status(404).json({
        mensaje:
          "La transaccion seleccionada no fue encontrada en nuestro sistema",
      });
    }
    res.status(200).json(transaccionSeleccionada);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener las ",
      error: error.message,
    });
  }
});

module.exports = router;
