const express = require("express");
const router = express.Router();
const sequelize = require("../../db/connection");
const { authlogin, isAdmin } = require("../../automiddleware/autho_login");

const {
  Administrador,
  EstadoServicio,
  Destino,
  Horario,
  Ruta,
  Turno,
} = require("../../Modelos/Index/Index");

// Consultar todos los horarios del sistema
router.get("/horario", authlogin, isAdmin, async (req, res) => {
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
          model: EstadoServicio,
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

router.get("/horario/:id_horario", authlogin, isAdmin, async (req, res) => {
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
          model: EstadoServicio,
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

//Registrar un nuevo Horario, solo por administrador
router.post("/horario", authlogin, isAdmin, async (req, res) => {
  try {
    const { precio, fecha_laboral, id_destino, id_ruta, id_turno } = req.body;

    // Validar campos obligatorios
    if (!precio || !fecha_laboral || !id_destino || !id_ruta || !id_turno) {
      return res.status(400).json({
        mensaje: "Complete todos los campos obligatorios",
      });
    }

    // Validar precio
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(precio)) || Number(precio) <= 0) {
      return res.status(400).json({
        mensaje:
          "El precio debe ser mayor que cero y tener hasta dos decimales",
      });
    }

    // Validar fecha laboral
    const fecha = new Date(fecha_laboral);

    if (
      typeof fecha_laboral !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(fecha_laboral) ||
      isNaN(fecha.getTime()) ||
      fecha.toISOString().split("T")[0] !== fecha_laboral
    ) {
      return res.status(400).json({
        mensaje: "La fecha laboral no es valida",
      });
    }

    const resultado = await sequelize.transaction(async (t) => {
      // Buscar la ruta
      const rutaEncontrada = await Ruta.findByPk(id_ruta, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!rutaEncontrada || !rutaEncontrada.ruta_activa) {
        return {
          status: 409,
          mensaje: "La ruta ingresada no fue encontrada",
        };
      }

      // Buscar el destino
      const destinoEncontrado = await Destino.findByPk(id_destino, {
        transaction: t,
      });

      if (!destinoEncontrado) {
        return {
          status: 404,
          mensaje: "El destino no fue encontrado",
        };
      }

      // Buscar el turno
      const turnoEncontrado = await Turno.findByPk(id_turno, {
        transaction: t,
      });

      if (!turnoEncontrado) {
        return {
          status: 404,
          mensaje: "El turno no fue encontrado",
        };
      }

      // Buscar al administrador interno
      const administrador = await Administrador.findOne({
        where: {
          id_usuario: req.user.id_usuario,
        },
        transaction: t,
      });

      if (!administrador) {
        return {
          status: 404,
          mensaje: "Administrador no fue encontrado",
        };
      }

      // Buscar el estado PENDIENTE
      const estadoPendiente = await EstadoServicio.findOne({
        where: {
          nombre_estado_servicio: "PENDIENTE",
        },
        transaction: t,
      });

      if (!estadoPendiente) {
        throw new Error("No existe el estado PENDIENTE");
      }

      // Crear el horario
      const nuevoHorario = await Horario.create(
        {
          precio,
          fecha_laboral,
          id_admin: administrador.id_admin,
          id_destino,
          id_ruta,
          id_turno,
          id_estado_servicio: estadoPendiente.id_estado_servicio,
        },
        {
          transaction: t,
        },
      );

      return {
        status: 201,
        mensaje: "Horario agregado correctamente",
        horario: nuevoHorario,
      };
    });

    res.status(resultado.status).json(resultado);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Ocurrio un error al crear el horario",
    });
  }
});

// UPDATE: Actualizar un horario existente
router.put("/horario/:id_horario", authlogin, isAdmin, async (req, res) => {
  try {
    const { precio, fecha_laboral, id_destino, id_ruta, id_turno } = req.body;

    // Validar campos obligatorios
    if (!precio || !fecha_laboral || !id_destino || !id_ruta || !id_turno) {
      return res.status(400).json({
        mensaje: "Complete todos los campos obligatorios",
      });
    }

    // Validar precio
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(precio)) || Number(precio) <= 0) {
      return res.status(400).json({
        mensaje: "El precio no es valido",
      });
    }

    // Validar fecha laboral
    const fecha = new Date(fecha_laboral);

    if (
      typeof fecha_laboral !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(fecha_laboral) ||
      isNaN(fecha.getTime()) ||
      fecha.toISOString().split("T")[0] !== fecha_laboral
    ) {
      return res.status(400).json({
        mensaje: "La fecha laboral no es valida",
      });
    }

    const resultado = await sequelize.transaction(async (t) => {
      // Buscar el horario
      const horarioEncontrado = await Horario.findByPk(req.params.id_horario, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!horarioEncontrado) {
        return {
          status: 404,
          mensaje: "Horario no encontrado",
        };
      }

      // Solo permitir editar horarios pendientes
      if (horarioEncontrado.id_estado_servicio !== 4) {
        return {
          status: 409,
          mensaje: "Solo se pueden editar horarios pendientes",
        };
      }

      // Verificar que la ruta este activa
      const rutaEncontrada = await Ruta.findByPk(id_ruta, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!rutaEncontrada || !rutaEncontrada.ruta_activa) {
        return {
          status: 409,
          mensaje: "La ruta no existe o esta desactivada",
        };
      }

      // Verificar que el destino exista
      const destinoEncontrado = await Destino.findByPk(id_destino, {
        transaction: t,
      });

      if (!destinoEncontrado) {
        return {
          status: 404,
          mensaje: "Destino no encontrado",
        };
      }

      // Verificar que el turno exista
      const turnoEncontrado = await Turno.findByPk(id_turno, {
        transaction: t,
      });

      if (!turnoEncontrado) {
        return {
          status: 404,
          mensaje: "Turno no encontrado",
        };
      }

      // Actualizar el horario
      await horarioEncontrado.update(
        {
          precio,
          fecha_laboral,
          id_destino,
          id_ruta,
          id_turno,
        },
        {
          transaction: t,
        },
      );

      return {
        status: 200,
        mensaje: "Horario actualizado correctamente",
        horario: horarioEncontrado,
      };
    });

    return res.status(resultado.status).json(resultado);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Ocurrio un error al actualizar el horario",
    });
  }
});

// DELETE: Cancelar un horario
router.delete("/horario/:id_horario", authlogin, isAdmin, async (req, res) => {
  try {
    const resultado = await sequelize.transaction(async (t) => {
      // Buscar el horario
      const horarioEncontrado = await Horario.findByPk(req.params.id_horario, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!horarioEncontrado) {
        return {
          status: 404,
          mensaje: "Horario no encontrado",
        };
      }

      // Validar si ya esta cancelado
      if (horarioEncontrado.id_estado_servicio === 3) {
        return {
          status: 409,
          mensaje: "El horario ya esta cancelado",
        };
      }

      // Proteger los horarios completados
      if (horarioEncontrado.id_estado_servicio === 5) {
        return {
          status: 409,
          mensaje: "No se puede cancelar un horario completado",
        };
      }

      // Buscar el estado CANCELADA
      const estadoCancelado = await EstadoServicio.findOne({
        where: {
          nombre_estado_servicio: "Cancelada",
        },
        transaction: t,
      });

      if (!estadoCancelado) {
        throw new Error("No existe el estado Cancelada");
      }

      // Cancelar el horario
      await horarioEncontrado.update(
        {
          id_estado_servicio: estadoCancelado.id_estado_servicio,
        },
        {
          transaction: t,
        },
      );

      return {
        status: 200,
        mensaje: "Horario cancelado correctamente",
        horario: horarioEncontrado,
      };
    });

    res.status(resultado.status).json(resultado);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Ocurrio un error al cancelar el horario",
    });
  }
});

module.exports = router;
