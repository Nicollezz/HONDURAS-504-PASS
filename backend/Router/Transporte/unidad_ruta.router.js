const express = require("express");
const router = express.Router();

const Unidad_Transporte = require("../../Modelos/Transporte/Unidad_Transporte");
const Unidad_Ruta = require("../../Modelos/Transporte/Unidad_Ruta");
const Ruta = require("../../Modelos/Operaciones/Ruta");

// Conseguir Unidad de Transporte & Ruta
router.get("/obtenerunidadruta", async (req, res) => {
  try {
    const obtenerunidadruta = await Unidad_Ruta.findAll({
      include: [
        {
          model: Unidad_Transporte,
          as: "unidadtransporte",
        },
        {
          model: Ruta,
          as: "ruta",
        },
      ],
    });

    res.status(200).json(obtenerunidadruta);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al obtener las Unidades de Rutas",
      error: error.message,
    });
  }
});

router.get(
  "/obtenerunidadruta/unidad/:id_unidad_transporte",
  async (req, res) => {
    try {
      const id_unidad_transporte = Number(req.params.id_unidad_transporte);

      if (
        !Number.isInteger(id_unidad_transporte) ||
        id_unidad_transporte <= 0
      ) {
        return res.status(400).json({
          message: " Las unidades de Rutas de Transporte no son validas",
        });
      }

      const unidadtransporteSeleccionada =
        await Unidad_Transporte.findByPk(id_unidad_transporte);

      if (!unidadtransporteSeleccionada) {
        return res.status(404).json({
          mensaje: "No fue posible encontrar la unidad de ruta seleccionada",
        });
      }

      const obtenerunidadruta = await Unidad_Ruta.findAll({
        where: { id_unidad_transporte },
        include: [
          {
            model: Unidad_Transporte,
            as: "unidadtransporte",
          },
          {
            model: Ruta,
            as: "ruta",
          },
        ],
      });

      res.status(200).json(obtenerunidadruta);
    } catch (error) {
      return res.status(500).json({
        message: "Ocurrio un error al obtener las Unidades de Rutas",
        error: error.message,
      });
    }
  },
);

module.exports = router;
