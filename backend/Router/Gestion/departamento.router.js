const express = require("express");
const router = express.Router();

const Departamento = require("../../Modelos/Gestion_Destinos/Departamento");

// Conseguir todos los departamentos registrados
router.get("/obtenerdepartamentos", async (req, res) => {
  try {
    const obtenerdepartamentos = await Departamento.findAll({
      attributes: ["id_departamento", "nombre_departamento", "zona_hn"],
      order: [["id_departamento", "ASC"]],
    });

    return res.status(200).json(obtenerdepartamentos);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al intentar obtener los departamentos",
      error: error.message,
    });
  }
});

// Consultar el departamento por id_departamento
router.get("/obtenerdepartamentos/:id_departamento", async (req, res) => {
  try {
    const id_departamento = Number(req.params.id_departamento);

    if (!Number.isInteger(id_departamento) || id_departamento <= 0) {
      return res
        .status(400)
        .json({ mensaje: "El Departamento tiene que ser un numero valido" });
    }

    const departamentoSeleccionado =
      await Departamento.findByPk(id_departamento);

    if (!departamentoSeleccionado) {
      return res
        .status(404)
        .json({ mensaje: "El departamento seleccionado no fue encontrado" });
    }

    return res.status(200).json(departamentoSeleccionado);
  } catch (error) {
    return res.status(500).json({
      message: "Ocurrio un error al obtener el Departamento seleccionado",
      error: error.message,
    });
  }
});

module.exports = router;
