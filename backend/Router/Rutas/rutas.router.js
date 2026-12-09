const express = require("express");
const router = express.Router();
const sequelize = require("../../db/connection");
const { Op } = require("sequelize");

const Estado_Servicio = require("../../Modelos/Operaciones/Estado_Servicio");
const Horario = require("../../Modelos/Operaciones/Horario");
const Ruta = require("../../Modelos/Operaciones/Ruta");

// READ: Listar todas las rutas
router.get("/ruta", async (req, res) => {
  try {
    const rutas = await Ruta.findAll();

    res.status(200).json(rutas);
  } catch (error) {
    res.status(500).json({
      error: "Ocurrio un error: " + error,
    });
  }
});

// CREATE: Registrar una nueva ruta
router.post("/ruta", async (req, res) => {
  try {
    const { nombre_ruta } = req.body;

    // Validar el nombre de la ruta
    if (
      typeof nombre_ruta !== "string" ||
      nombre_ruta.trim() === "" ||
      nombre_ruta.trim().length > 100
    ) {
      return res.status(400).json({
        mensaje: "El nombre de la ruta no es valido",
      });
    }

    // Verificar si la ruta ya existe
    const rutaExistente = await Ruta.findOne({
      where: {
        nombre_ruta: nombre_ruta.trim().toUpperCase(),
      },
    });

    if (rutaExistente) {
      return res.status(409).json({
        mensaje: "La ruta ya existe",
      });
    }

    // Crear la nueva ruta
    const nuevaRuta = await Ruta.create({
      nombre_ruta: nombre_ruta.trim().toUpperCase(),
      ruta_activa: true,
    });

    res.status(201).json({
      mensaje: "Ruta agregada correctamente",
      ruta: nuevaRuta,
    });
  } catch (error) {
    res.status(500).json({
      error: "Ocurrio un error: " + error,
    });
  }
});

// UPDATE: Actualizar una ruta existente
router.put("/ruta/:id_ruta", async (req, res) => {
  try {
    const { nombre_ruta } = req.body;

    const rutaEncontrada = await Ruta.findByPk(req.params.id_ruta);

    if (!rutaEncontrada) {
      return res.status(404).json({
        mensaje: "Ruta no encontrada",
      });
    }

    // Validar el nombre
    if (
      typeof nombre_ruta !== "string" ||
      nombre_ruta.trim() === "" ||
      nombre_ruta.trim().length > 100
    ) {
      return res.status(400).json({
        mensaje: "El nombre de la ruta no es valido",
      });
    }

    // Verificar si existe otra ruta con el mismo nombre
    const rutaExistente = await Ruta.findOne({
      where: {
        nombre_ruta: nombre_ruta.trim().toUpperCase(),
      },
    });

    if (rutaExistente && rutaExistente.id_ruta !== rutaEncontrada.id_ruta) {
      return res.status(409).json({
        mensaje: "Ya existe una ruta con ese nombre",
      });
    }

    await rutaEncontrada.update({
      nombre_ruta: nombre_ruta.trim().toUpperCase(),
    });

    res.status(200).json({
      mensaje: "Ruta actualizada correctamente",
      ruta: rutaEncontrada,
    });
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar actualizar la ruta seleccionada",
      error: error.message,
    });
  }
});

// DELETE: Desactivar ruta y cancelar horarios
router.delete("/ruta/:id_ruta", async (req, res) => {
  try {
    const resultado = await sequelize.transaction(async (t) => {
      // Buscar la ruta
      const rutaEncontrada = await Ruta.findByPk(req.params.id_ruta, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!rutaEncontrada) {
        return null;
      }

      // Buscar el estado CANCELADA
      const estadoCancelado = await Estado_Servicio.findOne({
        where: {
          nombre_estado_servicio: "Cancelada",
        },
        transaction: t,
      });

      if (!estadoCancelado) {
        throw new Error("No existe el estado Cancelada");
      }

      // Desactivar la ruta
      await rutaEncontrada.update(
        {
          ruta_activa: false,
        },
        {
          transaction: t,
        },
      );

      // Cancelar horarios asociados
      const [horariosCancelados] = await Horario.update(
        {
          id_estado_servicio: estadoCancelado.id_estado_servicio,
        },
        {
          where: {
            id_ruta: rutaEncontrada.id_ruta,
            id_estado_servicio: {
              [Op.in]: [1, 2, 4],
            },
          },
          transaction: t,
        },
      );

      return {
        mensaje: "Ruta desactivada correctamente",
        horarios_cancelados: horariosCancelados,
        ruta: rutaEncontrada,
      };
    });

    if (!resultado) {
      return res.status(404).json({
        mensaje: "Ruta no encontrada",
      });
    }

    res.status(200).json(resultado);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar eliminar la ruta seleccionada",
      error: error.message,
    });
  }
});

router.get("/ruta/:id_", async (req, res) => {
  try {
    const rutas = await Ruta.findAll();

    res.status(200).json(rutas);
  } catch (error) {
    res.status(500).json({
      error: "Ocurrio un error: " + error,
    });
  }
});

module.exports = router;
