const express = require("express");
const router = express.Router();
const { authlogin, isAdmin } = require("../../automiddleware/autho_login");

const {
  Jornada,
  EstadoServicio,
  Horario,
  Ruta,
  Destino,
  UnidadTransporte,
  UnidadRuta,
  OperadorUnidad,
  Turno,
} = require("../../Modelos/Index/Index");

// Conseguir todas las jornadas registradas
router.get("/jornada", authlogin, isAdmin, async (req, res) => {
  try {
    const consultarjornada = await Jornada.findAll({
      include: [
        {
          model: Horario,
          as: "horario",
          include: [
            {
              model: Ruta,
              as: "ruta",
            },
            {
              model: Destino,
              as: "destino",
            },
            {
              model: EstadoServicio,
              as: "estadoservicio",
            },
            {
              model: Turno,
              as: "turno",
            },
          ],
        },
        {
          model: UnidadTransporte,
          as: "unidadtransporte",
        },
      ],
    });

    return res.status(200).json(consultarjornada);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al obtener las Jornadas registradas",
      error: error.message,
    });
  }
});

//Consultar la Jornada por el id_jornada
router.get("/jornada/:id_jornada", authlogin, isAdmin, async (req, res) => {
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
          as: "horario",
        },
        {
          model: UnidadTransporte,
          as: "unidadtransporte",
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

// CREATE: Registrar una nueva jornada
router.post("/jornada", authlogin, isAdmin, async (req, res) => {
  try {
    const {
      tipo_turno,
      turno_entrada,
      turno_salida,
      id_horario,
      id_unidad_transporte,
    } = req.body;

    // Validar campos obligatorios
    if (
      !tipo_turno ||
      !turno_entrada ||
      !turno_salida ||
      !id_horario ||
      !id_unidad_transporte
    ) {
      return res.status(400).json({
        mensaje: "Complete todos los campos obligatorios",
      });
    }

    // Validar formato de las horas
    const formatoHora = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

    if (!formatoHora.test(turno_entrada) || !formatoHora.test(turno_salida)) {
      return res.status(400).json({
        mensaje: "El formato de las horas no es valido",
      });
    }

    // Normalizar las horas
    const entrada =
      turno_entrada.length === 5 ? turno_entrada + ":00" : turno_entrada;

    const salida =
      turno_salida.length === 5 ? turno_salida + ":00" : turno_salida;

    if (salida <= entrada) {
      return res.status(400).json({
        mensaje: "La hora de salida debe ser posterior a la hora de entrada",
      });
    }

    const resultado = await sequelize.transaction(async (t) => {
      // Buscar la unidad de transporte
      const unidadtransporte = await UnidadTransporte.findByPk(
        id_unidad_transporte,
        {
          transaction: t,
          lock: t.LOCK.UPDATE,
        },
      );

      if (!id_unidad_transporte) {
        return {
          status: 404,
          mensaje: "Unidad de transporte no encontrada",
        };
      }

      // Buscar el horario
      const horario = await Horario.findByPk(id_horario, { transaction: t });

      if (!horario) {
        return {
          status: 404,
          mensaje: "Horario no encontrado",
        };
      }

      // Verificar que la ruta este activa
      const ruta = await Ruta.findByPk(horario.id_ruta, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!ruta || !ruta.ruta_activa) {
        return {
          status: 409,
          mensaje: "La ruta esta desactivada",
        };
      }

      // Comprobar nuevamente el horario
      const horarioActual = await Horario.findByPk(id_horario, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (
        !horarioActual ||
        horarioActual.id_ruta !== ruta.id_ruta ||
        horarioActual.id_estado_servicio !== 4
      ) {
        return {
          status: 409,
          mensaje: "El horario debe estar pendiente y disponible",
        };
      }

      // Verificar asignacion de la unidad a la ruta
      const unidadAsignada = await UnidadRuta.findOne({
        where: {
          unidadtransporte,
          id_ruta: horarioActual.id_ruta,
        },
        transaction: t,
      });

      if (!unidadAsignada) {
        return {
          status: 409,
          mensaje: "La unidad no esta asignada a esta ruta",
        };
      }

      // Verificar jornadas superpuestas
      const jornadaExistente = await Jornada.findOne({
        where: {
          unidadtransporte,
          turno_entrada: {
            [Op.lt]: salida,
          },
          turno_salida: {
            [Op.gt]: entrada,
          },
        },
        include: [
          {
            model: Horario,
            as: "horario",
            required: true,
            where: {
              fecha_laboral: horarioActual.fecha_laboral,
              estado_servicio: {
                [Op.ne]: 3,
              },
            },
          },
        ],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (jornadaExistente) {
        return {
          status: 409,
          mensaje: "La unidad ya tiene una jornada en ese intervalo de tiempo",
        };
      }

      // Registrar la jornada
      const nuevaJornada = await Jornada.create(
        {
          turno_entrada: entrada,
          turno_salida: salida,
          id_horario,
          id_unidad_transporte,
        },
        {
          transaction: t,
        },
      );

      return {
        status: 201,
        mensaje: "Jornada agregada correctamente",
        jornada: nuevaJornada,
      };
    });

    res.status(resultado.status).json(resultado);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Ocurrio un error al crear la jornada",
    });
  }
});

// UPDATE: Actualizar una jornada
router.put("/jornada/:id_jornada", authlogin, isAdmin, async (req, res) => {
  try {
    const { tipo_turno, turno_entrada, turno_salida, id_unidad_transporte } =
      req.body;

    // Validar campos obligatorios
    if (
      !tipo_turno ||
      !turno_entrada ||
      !turno_salida ||
      !id_unidad_transporte
    ) {
      return res.status(400).json({
        mensaje: "Complete todos los campos obligatorios",
      });
    }

    // Validar formato de las horas
    const formatoHora = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

    if (!formatoHora.test(turno_entrada) || !formatoHora.test(turno_salida)) {
      return res.status(400).json({
        mensaje: "El formato de las horas no es valido",
      });
    }

    const entrada =
      turno_entrada.length === 5 ? turno_entrada + ":00" : turno_entrada;

    const salida =
      turno_salida.length === 5 ? turno_salida + ":00" : turno_salida;

    if (salida <= entrada) {
      return res.status(400).json({
        mensaje: "La hora de salida debe ser posterior a la hora de entrada",
      });
    }

    const resultado = await sequelize.transaction(async (t) => {
      // Buscar la jornada
      const jornada = await Jornada.findByPk(req.params.id_jornada, {
        transaction: t,
      });

      if (!jornada) {
        return {
          status: 404,
          mensaje: "Jornada no encontrada",
        };
      }

      // Verificar la unidad de transporte
      const unidad = await UnidadTransporte.findByPk(id_unidad_transporte, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!unidad) {
        return {
          status: 404,
          mensaje: "Unidad de transporte no encontrada",
        };
      }

      // Buscar el horario asociado
      const horario = await Horario.findByPk(jornada.id_horario, {
        transaction: t,
      });

      if (!horario) {
        return {
          status: 404,
          mensaje: "Horario no encontrado",
        };
      }

      // Verificar la ruta
      const ruta = await Ruta.findByPk(horario.id_ruta, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!ruta || !ruta.ruta_activa) {
        return {
          status: 409,
          mensaje: "La ruta esta desactivada",
        };
      }

      // Verificar el estado actual del horario
      const horarioActual = await Horario.findByPk(jornada.id_horario, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (
        !horarioActual ||
        horarioActual.id_ruta !== ruta.id_ruta ||
        horarioActual.id_estado_servicio !== 4
      ) {
        return {
          status: 409,
          mensaje: "Solo se pueden editar jornadas de horarios pendientes",
        };
      }

      const jornadaActual = await Jornada.findByPk(req.params.id_jornada, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!jornadaActual) {
        return {
          status: 404,
          mensaje: "Jornada no encontrada",
        };
      }

      // Verificar asignacion de unidad
      const unidadAsignada = await UnidadRuta.findOne({
        where: {
          id_unidad_transporte,
          id_ruta: horarioActual.id_ruta,
        },
        transaction: t,
      });

      if (!unidadAsignada) {
        return {
          status: 409,
          mensaje: "La unidad no esta asignada a esta ruta",
        };
      }

      // Verificar horas superpuestas
      const jornadaExistente = await Jornada.findOne({
        where: {
          id_jornada: {
            [Op.ne]: jornadaActual.id_jornada,
          },
          id_unidad_transporte,
          turno_entrada: {
            [Op.lt]: salida,
          },
          turno_salida: {
            [Op.gt]: entrada,
          },
        },
        include: [
          {
            model: Horario,
            as: "horario",
            required: true,
            where: {
              fecha_laboral: horarioActual.fecha_laboral,
              estado_servicio: {
                [Op.ne]: 3,
              },
            },
          },
        ],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (jornadaExistente) {
        return {
          status: 409,
          mensaje: "La unidad ya tiene una jornada en ese intervalo de tiempo",
        };
      }

      // Actualizar la jornada
      await jornadaActual.update(
        {
          turno_entrada: entrada,
          turno_salida: salida,
          id_unidad_transporte,
        },
        {
          transaction: t,
        },
      );

      return {
        status: 200,
        mensaje: "Jornada actualizada correctamente",
        jornada: jornadaActual,
      };
    });

    res.status(resultado.status).json(resultado);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Ocurrio un error al actualizar la jornada",
    });
  }
});

// DELETE: Eliminar una jornada pendiente
router.delete("/jornada/:id_jornada", authlogin, isAdmin, async (req, res) => {
  try {
    const resultado = await sequelize.transaction(async (t) => {
      // Buscar la jornada
      const jornada = await Jornada.findByPk(req.params.id_jornada, {
        transaction: t,
      });

      if (!jornada) {
        return {
          status: 404,
          mensaje: "Jornada no encontrada",
        };
      }

      // Buscar el horario asociado
      const horario = await Horario.findByPk(jornada.id_horario, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!horario) {
        return {
          status: 404,
          mensaje: "Horario no encontrado",
        };
      }

      // Solo eliminar jornadas de horarios pendientes
      if (horario.estado_servicio !== 4) {
        return {
          status: 409,
          mensaje: "Solo se pueden eliminar jornadas de horarios pendientes",
        };
      }

      // Comprobar que la jornada siga existiendo
      const jornadaActual = await Jornada.findByPk(req.params.id_jornada, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!jornadaActual) {
        return {
          status: 404,
          mensaje: "Jornada no encontrada",
        };
      }

      // Eliminar la jornada
      await jornadaActual.destroy({
        transaction: t,
      });

      return {
        status: 200,
        mensaje: "Jornada eliminada correctamente",
      };
    });

    res.status(resultado.status).json(resultado);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Ocurrio un error al eliminar la jornada",
    });
  }
});

module.exports = router;
