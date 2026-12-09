const express = require("express");
const router = express.Router();
const sequelize = require("../../db/connection");

const Administrador = require("../../Modelos/Roles/Administrador");
const Estado_Servicio = require("../../Modelos/Operaciones/Estado_Servicio");
const Destino = require("../../Modelos/Gestion_Destinos/Destino");
const Horario = require("../../Modelos/Operaciones/Horario");
const Turno = require("../../Modelos/Transporte/Turno");
const Ruta = require("../../Modelos/Operaciones/Ruta");

// Consultar todos los horarios del sistema
router.get("/consultarhorarios", async (req, res) => {
  try {
    const consultarhorarios = await Horario.findAll({
      include: [
        {
          model: Administrador,
          as: "administrador",
        },
        {
          model: Destino,
          as: "destino",
        },
        {
          model: Ruta,
          as: "ruta",
        },
        {
          model: Turno,
          as: "turno",
        },
        {
          model: Estado_Servicio,
          as: "estadoservicio",
        },
      ],
      order: [["fecha_laboral", "DESC"]],
    });

    res.status(200).json(consultarhorarios);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener los horarios",
      error: error.message,
    });
  }
});

router.get("/consultarhorarios/:id_horario", async (req, res) => {
  try {
    const { id_horario } = req.params;

    const horarioSeleccionado = await Horario.findByPk(id_horario, {
      include: [
        {
          model: Administrador,
          as: "administrador",
        },
        {
          model: Destino,
          as: "destino",
        },
        {
          model: Ruta,
          as: "ruta",
        },
        {
          model: Turno,
          as: "turno",
        },
        {
          model: Estado_Servicio,
          as: "estadoservicio",
        },
      ],
    });

    if (!horarioSeleccionado) {
      return res
        .status(404)
        .json({ mensaje: "El horario seleccionado no fue encontrado" });
    }

    res.status(200).json(horarioSeleccionado);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener el horario seleccionado",
      error: error.message,
    });
  }
});

// Registrar un nuevo Horario, solo por administrador
router.post("/registrarhorarios", async (req, res) => {
  let proceso;
  try {
    const {
      fecha_laboral,
      id_admin,
      id_destino,
      id_ruta,
      id_turno,
      id_estado_servicio,
    } = req.body;

    const administradorh = await Administrador.findByPk(id_admin);
    const destinoh = await Destino.findByPk(id_destino);
    const rutah = await Ruta.findByPk(id_ruta);
    const turnoh = await Turno.findByPk(id_turno);
    const estadoservicioh = await Estado_Servicio.findByPk(id_estado_servicio);

    if (!administradorh || !destinoh || !rutah || !turnoh || !estadoservicioh) {
      return res
        .status(404)
        .json({ mensaje: "Los valores ingresados no existen o estan vacios" });
    }

    proceso = await sequelize.transaction();

    const registroHorario = await Horario.create(
      {
        fecha_laboral,
        id_admin,
        id_destino,
        id_ruta,
        id_turno,
        id_estado_servicio,
      },
      {
        transaction: proceso,
      },
    );

    await proceso.commit();

    res.status(201).json(registroHorario);
  } catch (error) {
    if (proceso || !proceso.finished) {
      await proceso.rollback();
    }

    res.status(500).json({
      message: "Ocurrio un error al registrar un nuevo horario",
      error: error.message,
    });
  }
});

module.exports = router;
