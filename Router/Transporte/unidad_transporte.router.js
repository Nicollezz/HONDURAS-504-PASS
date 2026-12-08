const express = require("express");
const router = express.Router();

const Unidad_Transporte = require("../../Modelos/Transporte/Unidad_Transporte");
const Empresa = require("../../Modelos/Transporte/Empresa");

// Conseguir todas las Unidades de Transporte Registradas
router.get("/obtenerunidadtransporte", async (req, res) => {
  try {
    const obtenerUnidadTransporte = await Unidad_Transporte.findAll({
      include: [
        {
          model: Empresa,
          as: "empresa",
        },
      ],
    });

    res.status(200).json(obtenerUnidadTransporte);
  } catch (error) {
    res.status(500).json({
      message:
        "Ocurrio un error al intentar obtener las unidades de transporte",
      error: error.message,
    });
  }
});

// Conseguir la Unidad de Transporte por id_unidad_transporte
router.get(
  "/obtenerunidadtransporte/:id_unidad_transporte",
  async (req, res) => {
    try {
      const id_unidad_transporte = Number(req.params.id_unidad_transporte);

      if (
        !Number.isInteger(id_unidad_transporte) ||
        id_unidad_transporte <= 0
      ) {
        return res.status(400).json({
          mensaje: "La Unidad de Transporte tiene que ser un valor valido.",
        });
      }

      const obtenerUnidadTransporte = await Unidad_Transporte.findByPk(
        id_unidad_transporte,
        {
          include: [
            {
              model: Empresa,
              as: "empresa",
            },
          ],
        },
      );

      if (!obtenerUnidadTransporte) {
        return res.status(404).json({
          mensaje: "La unidad de Transporte seleccionada no fue encontrada",
        });
      }

      res.status(200).json(obtenerUnidadTransporte);
    } catch (error) {
      res.status(500).json({
        message:
          "Ocurrio un error al intentar obtener la Unidad de Transporte seleccionada.",
        error: error.message,
      });
    }
  },
);

// Conseguir la Unidades de Transporte que pertenecen a una Empresa.

router.get("/obtenerunidadtransporte/empresa/:id_empresa", async (req, res) => {
  try {
    const id_empresa = Number(req.params.id_empresa);

    if (!Number.isInteger(id_empresa) || id_empresa <= 0) {
      return res
        .status(404)
        .json({ mensaje: "Los campos ingresados no son validos" });
    }
    const id_unidadtransporteEmpresa = await Empresa.findByPk(id_empresa);

    if (!id_unidadtransporteEmpresa) {
      return res.status(400).json({
        mensaje: "La Empresa seleccionada no fue encontrada",
      });
    }

    const obtenerUnidadTransporte = await Unidad_Transporte.findAll({
      where: { id_empresa },
      include: [
        {
          model: Empresa,
          as: "empresa",
        },
      ],
    });

    res.status(200).json(obtenerUnidadTransporte);
  } catch (error) {
    res.status(500).json({
      message:
        "Ocurrio un error al intentar obtener la Unidad de Transporte seleccionada.",
      error: error.message,
    });
  }
});

module.exports = router;
