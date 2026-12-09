const express = require("express");
const router = express.Router();

const Estado_Servicio = require("../../Modelos/Operaciones/Estado_Servicio");

// Consultar por todos los Estados del Servicio
router.get("/obtenerestadoservicio", async (req, res) => {
  try {
    const consultarestadoservicio = await Estado_Servicio.findAll({
      attributes: ["id_estado_servicio", "nombre_estado_servicio"],
      order: [["id_estado_servicio", "ASC"]],
    });

    return res.status(200).json(consultarestadoservicio);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar los Estados del Servicio",
      error: error.message,
    });
  }
});

// Consultar por los Estados del Servicio por id_estado_servicio;
router.get("/obtenerestadoservicio/:id_estado_servicio", async (req, res) => {
  try {
    const id_estado_servicio = Number(req.params.id_estado_servicio);

    if (!Number.isInteger(id_estado_servicio) || id_estado_servicio <= 0) {
      return res.status(400).json({
        mensaje: "El estado del servicio ingresado no esta registrado",
      });
    }

    const estadoservicioSeleccionado =
      await Estado_Servicio.findByPk(id_estado_servicio);

    if (!estadoservicioSeleccionado) {
      return res.status(404).json({
        mensaje: "El estado del servicio seleccionado no fue encontrada",
      });
    }

    return res.status(200).json(estadoservicioSeleccionado);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al obtener el estado del servicio",
      error: error.message,
    });
  }
});

module.exports = router;
