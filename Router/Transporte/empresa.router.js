const express = require("express");
const router = express.Router();

const Empresa = require("../../Modelos/Transporte/Empresa");

// Consultar por todas las empresas registradas
router.get("/obtenerempresas", async (req, res) => {
  try {
    const consultarempresas = await Empresa.findAll();

    res.status(200).json(consultarempresas);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener las empresas,",
      error: error.message,
    });
  }
});

// Consultar las empresas registradas por id_empresa
router.get("/obtenerempresas/:id_empresa", async (req, res) => {
  try {
    const id_empresa = Number(req.params.id_empresa);

    if (!Number.isInteger(id_empresa) || id_empresa <= 0) {
      return res
        .status(400)
        .json({ mensaje: "La Empresa tiene que ser un numero valido" });
    }

    const empresaSeleccionada = await Empresa.findByPk(id_empresa);

    if (!empresaSeleccionada) {
      return res
        .status(404)
        .json({ mensaje: "La empresa seleccionada no fue encontrada" });
    }

    res.status(200).json(empresaSeleccionada);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al obtener la Empresa seleccionada",
      error: error.message,
    });
  }
});

module.exports = router;
