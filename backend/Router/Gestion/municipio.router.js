const express = require("express");
const router = express.Router();

const Municipio = require("../../Modelos/Gestion_Destinos/Municipio");
const Departamento = require("../../Modelos/Gestion_Destinos/Departamento");
const { where, Model } = require("sequelize");

// Conseguir todos los municipios registrados
router.get("/obtenermunicipios", async (req, res) => {
  try {
    const obtenermunicipios = await Municipio.findAll({
      attributes: ["id_municipio", "nombre_municipio", "id_departamento"],
      order: [["id_municipio", "ASC"]],
    });

    return res.status(200).json(obtenermunicipios);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al intentar obtener los municipios",
      error: error.message,
    });
  }
});

// Consultar el municipio que pertenece al Departamento por id_departamento
router.get(
  "/obtenermunicipios/departamento/:id_departamento",
  async (req, res) => {
    try {
      const id_departamento = Number(req.params.id_departamento);

      if (!Number.isInteger(id_departamento) || id_departamento <= 0) {
        return res
          .status(400)
          .json({ mensaje: "El Departamento tiene que ser un numero valido" });
      }

      const departamentoSeleccionado = await Departamento.findByPk(
        id_departamento,
        {
          include: [
            {
              model: Municipio,
              as: "municipio",
            },
          ],
        },
      );

      if (!departamentoSeleccionado) {
        return res.status(404).json({
          mensaje: "No se encontro un municipio asociados a ese Departamento",
        });
      }

      return res.status(200).json(departamentoSeleccionado);
    } catch (error) {
      return res.status(500).json({
        message:
          "Ocurrio un error al obtener el Municipio seleccionado para departamento",
        error: error.message,
      });
    }
  },
);

// Consultar el municipio por id_municipio
router.get("/obtenermunicipios/:id_municipio", async (req, res) => {
  try {
    const id_municipio = Number(req.params.id_municipio);

    if (!Number.isInteger(id_municipio) || id_municipio <= 0) {
      return res
        .status(400)
        .json({ mensaje: "El Municipio tiene que ser un numero valido" });
    }

    const municipioSeleccionado = await Municipio.findByPk(id_municipio);

    if (!municipioSeleccionado) {
      return res
        .status(404)
        .json({ mensaje: "El municipio seleccionado no fue encontrado" });
    }

    return res.status(200).json(municipioSeleccionado);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al obtener el Municipio seleccionado",
      error: error.message,
    });
  }
});

module.exports = router;
