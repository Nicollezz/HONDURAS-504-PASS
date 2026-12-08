const express = require("express");
const router = express.Router();

const Jornada = require("../../Modelos/Operaciones/Jornada");
const Horario = require("../../Modelos/Operaciones/Horario");
const Operador_Unidad = require("../../Modelos/Roles/Operador_Unidad");

// Conseguir todas las jornadas registradas
router.get("/obtenerjornada", async (req, res) => {
  try {
    const obtenerjornada = await Jornada.findAll({
      include: [
        {
          model: Horario,
          as: "Horario",
        },
        {
          model: Operador_Unidad,
          as: "OperadorUnidad",
        },
      ],
    });

    return res.status(200).json(obtenerjornada);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al obtener las Jornadas registradas",
      error: error.message,
    });
  }
});

//Consultar la Jornada por el id_jornada
router.get("/obtenerjornada/:id_jornada", async (req, res) => {
  try {
    const id_jornada = Number(req.params.id_jornada);

    if (!Number.isInteger(id_jornada) || id_jornada <= 0) {
      return res
        .status(400)
        .json({ mensaje: "La Jornada tiene que ser un entero positivo" });
    }

    const jornadaSeleccionada = await Jornada.findByPk(id_jornada, {
      include: [
        {
          model: Horario,
          as: "Horario",
        },
        {
          model: Operador_Unidad,
          as: "OperadorUnidad",
        },
      ],
    });

    if (!jornadaSeleccionada) {
      return res.status(404).json({
        mensaje: "La jornada seleccionado no se encontro",
      });
    }

    return res.status(200).json(jornadaSeleccionada);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al intentar obtener las jornadas",
      error: error.message,
    });
  }
});

module.exports = router;
