const express = require("express");
const router = express.Router();

const Turno = require("../../Modelos/Transporte/Turno");
const { where } = require("sequelize");

// Conseguir todos los Turnos Registrados
router.get("/obtenerrturnos", async (req, res) => {
  try {
    const obtenerturnos = await Turno.findAll({
      attributes: ["id_turno", "tipo_turno", "turno_entrada", "turno_salida"],
      order: [["id_turno", "ASC"]],
    });

    res.status(200).json(obtenerturnos);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener los turnos",
      error: error.message,
    });
  }
});

// Conseguir el turno por id_turno
router.get("/obtenerturnos/:id_turno", async (req, res) => {
  try {
    const id_turno = Number(req.params.id_turno);

    if (!Number.isInteger(id_turno) || id_turno <= 0) {
      return res
        .status(400)
        .json({ mensaje: "El Turno tiene que ser un numero valido" });
    }

    const turnoSeleccionado = await Turno.findByPk(id_turno);

    if (!turnoSeleccionado) {
      return res
        .status(404)
        .json({ mensaje: "El Turno seleccionada no fue encontrada" });
    }

    return res.status(200).json(turnoSeleccionado);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al obtener el turno seleccionada",
      error: error.message,
    });
  }
});

module.exports = router;
