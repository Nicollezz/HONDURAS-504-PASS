const express = require("express");
const router = express.Router();
const sequelize = require("../../db/connection");
const { authlogin, isAdmin } = require("../../automiddleware/autho_login");

const { NombrePlan } = require("../../Modelos/Index/Index");

router.get("/planes", async (req, res) => {
  try {
    const consultarplanes = await NombrePlan.findAll();
    res.status(200).json(consultarplanes);
  } catch (error) {
    res.status(500).json({
      error: "Ocurrio un error al intentar los nombres de planes" + error,
    });
  }
});

// Consultar planes por identificador
router.get("/planes/:id_plan", async (req, res) => {
  try {
    const { id_plan } = req.params;

    const planSeleccionado = await NombrePlan.findByPk(id_plan);

    if (!planSeleccionado) {
      return res.status(404).json({ mensaje: "El plan no fue encontrado" });
    }
    res.status(200).json(planSeleccionado);
  } catch (error) {
    res.status(500).json({
      error:
        "Ocurrio un error al intentar obtener el plan seleccionado" + error,
    });
  }
});

// Insertar nuevo plan en la vista del usuario, solo permitido por Administrador
router.post("/insertarplannuevo", authlogin, isAdmin, async (req, res) => {
  let generarplan;
  try {
    generarplan = await sequelize.transaction();
    const { nombre_plan, precio_plan, dias_plan } = req.body;

    if (!nombre_plan || !precio_plan || !dias_plan)
      return res
        .status(400)
        .json({ mensaje: "Todos los campos son obligatorios" });

    if (precio_plan <= 0 || dias_plan <= 0) {
      return res
        .status(400)
        .json({ mensaje: "Los campos ingresados no pueden ser ceros" });
    }

    const planExistente = await NombrePlan.findOne({
      where: {
        nombre_plan,
      },
      transaction: generarplan,
    });

    if (planExistente) {
      await generarplan.rollback();
      return res
        .status(409)
        .json({ mensaje: "El plan ya existe en nuestro sistema" });
    }

    const newPlan = await NombrePlan.create(
      {
        nombre_plan,
        precio_plan,
        dias_plan,
      },
      { transaction: generarplan },
    );

    await generarplan.commit();

    res.status(201).json(newPlan);
  } catch (error) {
    if (generarplan && !generarplan.finished) {
      await generarplan.rollback();
    }

    res.status(500).json({
      error:
        "Ocurrio un error al intentar obtener el plan seleccionado" + error,
    });
  }
});

// Para actualizar un plan ya existente
router.put("/actualizarplan/:id_plan", async (req, res) => {
  let actualizarplan;
  try {
    actualizarplan = await sequelize.transaction();
    const { nombre_plan, precio_plan, dias_plan } = req.body;
    const { id_plan } = req.params;

    const planExistente = await NombrePlan.findByPk(id_plan, {
      transaction: actualizarplan,
    });

    if (!planExistente) {
      await actualizarplan.rollback();
      return res
        .status(404)
        .json({ mensaje: "El plan seleccionado no ha sido encontrado" });
    }

    if (!nombre_plan || precio_plan == null || dias_plan == null) {
      return res.status(400).json({ mensaje: "Uno de los campos esta vacio" });
    }

    if (precio_plan <= 0 || dias_plan <= 0) {
      return res.status(400).json({
        mensaje: "Los campos ingresados tienen que ser mayores a cero",
      });
    }

    const nombreExistente = await NombrePlan.findOne({
      where: {
        nombre_plan,
      },
      transaction: actualizarplan,
    });

    if (nombreExistente && nombreExistente.id_nombre_plan !== Number(id_plan)) {
      return res
        .status(409)
        .json({ mensaje: "El nombre ya pertenecer a otro plan diferente" });
    }

    await NombrePlan.update(
      {
        nombre_plan,
        precio_plan,
        dias_plan,
      },
      {
        where: { id_nombre_plan: planExistente.id_nombre_plan },
        transaction: actualizarplan,
      },
    );
    // Confirmar Transaccion
    await actualizarplan.commit();

    res.status(200).json({ mensaje: "Se ha actualizado el plan exitosamente" });
  } catch (error) {
    if (actualizarplan && !actualizarplan.finished) {
      await actualizarplan.rollback();
    }
    res.status(500).json({
      error:
        "Ocurrio un error al intentar actualizar el plan seleccionado" + error,
    });
  }
});

module.exports = router;
