const express = require("express");
const router = express.Router();

const Transaccion = require("../../Modelos/Planes/Transaccion");
const Usuario = require("../../Modelos/Roles/Usuario");
const Plan_Compra = require("../../Modelos/Planes/Plan_Compra");
const Metodo_Pago = require("../../Modelos/Planes/Metodo_Pago");
const Estado_Transaccion = require("../../Modelos/Planes/Estado_Transaccion");

// Consultar todas las transacciones de los usuarios registrados
router.get("/consultartransacciones", async (req, res) => {
  try {
    const consultarTransacciones = await Transaccion.findAll({
      include: [
        {
          model: Plan_Compra,
          as: "plancompra",
        },
        {
          model: Metodo_Pago,
          as: "metodopago",
        },
        {
          model: Estado_Transaccion,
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
router.get("/consultartransacciones/usuario/:id_usuario", async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const usuarioSeleccionado = await Usuario.findByPk(id_usuario);

    if (!usuarioSeleccionado) {
      return res
        .status(404)
        .json({ mensaje: "El usuario buscado no fue encontrado" });
    }

    const consultarTransaccion = await Transaccion.findAll({
      include: [
        {
          model: Plan_Compra,
          as: "plancompra",
          where: { id_usuario },
          required: true,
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
router.get("/consultartransacciones/:id_transaccion", async (req, res) => {
  try {
    const { id_transaccion } = req.params;

    if (!id_transaccion) {
      return res.status(400).json({
        message:
          "El numero de transaccion no fue encontrada en nuestro sistema",
      });
    }

    const transaccionSeleccionada = await Transaccion.findByPk(id_transaccion, {
      include: [
        {
          model: Plan_Compra,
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
