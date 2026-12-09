const express = require("express");
const router = express.Router();
const sequelize = require("../../db/connection");

const Nombre_Plan = require("../../Modelos/Planes/Nombre_Plan");
const Saldo_Actual = require("../../Modelos/Planes/Saldo_Actual");
const Estado_Plan = require("../../Modelos/Planes/Estado_Plan");
const Plan_Compra = require("../../Modelos/Planes/Plan_Compra");
const Usuario = require("../../Modelos/Roles/Usuario");

// Realizar la compra del plan seleccionado
router.post("/comprarsaldo", async (req, res) => {
  let purchaseplan;
  try {
    purchaseplan = await sequelize.transaction();
    const { id_nombre_plan, id_usuario } = req.body;

    const newplan = await Nombre_Plan.findByPk(id_nombre_plan, {
      transaction: purchaseplan,
    });

    if (!newplan) {
      await purchaseplan.rollback();
      return res.status(400).json({
        mensaje: "No se pudo obtener el plan seleccionado",
      });
    }

    const saldo = await Saldo_Actual.findOne({
      where: {
        id_usuario,
      },
      transaction: purchaseplan,
    });

    const fechaactual = new Date();
    fechaactual.setHours(0, 0, 0, 0);

    let fecha_inicial = new Date(fechaactual);

    if (saldo && saldo.estado_plan === "Activo") {
      const fechaPrevia = new Date(`${saldo.fecha_expiracion}T00:00:00`);

      if (fechaPrevia > fechaactual) {
        fecha_inicial = fechaPrevia;
      }
    }

    const fecha_compra = new Date();

    const fecha_expiracion = new Date(fecha_inicial);

    const dias_comprados = newplan.dias_plan;

    fecha_expiracion.setDate(fecha_expiracion.getDate() + dias_comprados);

    const compraPendiente = fecha_inicial > fechaactual;

    const estadoCompra = await Estado_Plan.findOne({
      where: {
        nombre_estado_plan: compraPendiente ? "Pendiente" : "Activo",
      },
      transaction: purchaseplan,
    });

    if (!estadoCompra) {
      await purchaseplan.rollback();
      return res.status(400).json({ mensaje: "No se encontro el estado" });
    }

    const newPurchase = await Plan_Compra.create(
      {
        fecha_inicio: fecha_inicial,
        fecha_compra,
        fecha_expiracion,
        dias_comprados,
        precio_pagado: newplan.precio_plan,
        id_nombre_plan,
        id_usuario,
        id_estado_plan: estadoCompra.id_estado_plan,
      },
      { transaction: purchaseplan },
    );

    let saldoActualizado;

    if (!saldo) {
      saldoActualizado = await Saldo_Actual.create(
        {
          fecha_expiracion,
          estado_plan: "Activo",
          id_usuario,
        },
        { transaction: purchaseplan },
      );
    } else {
      await saldo.update(
        {
          fecha_expiracion,
          estado_plan: "Activo",
        },
        { transaction: purchaseplan },
      );
      saldoActualizado = saldo;
    }

    // Confirma la transaccion
    await purchaseplan.commit();

    res.status(201).json({
      mensaje: "La compra ha sido exitosa",
      compra: newPurchase,
      saldo: saldoActualizado,
    });
  } catch (error) {
    if (purchaseplan && !purchaseplan.finished) {
      await purchaseplan.rollback();
    }

    console.error(error);

    res.status(500).json({
      error: "Ocurrio un error al registrar la compra de saldo",
      error: error.message,
    });
  }
});

// Obtener una compra especifica
router.get("/obtenercompraid/:id_plan_compra", async (req, res) => {
  try {
    const { id_plan_compra } = req.params;

    const compraEspecifica = await Plan_Compra.findOne({
      where: { id_plan_compra },
      include: [
        {
          model: Nombre_Plan,
          as: "nombreplan",
        },
      ],
    });

    if (!compraEspecifica) {
      return res.status(404).json({
        mensaje:
          "La compra seleccionada no fue encontrada en el historial del usuario",
      });
    }

    res.status(200).json(compraEspecifica);
  } catch (error) {
    res.status(500).json({
      mensaje:
        "Ocurrio un error al intentar obtener la compra seleccionada del historial de compras",
      error: error.message,
    });
  }
});

// Obtener el historial de compras de un usuario en especifico
router.get("/obtenercomprasusuario/:id_usuario", async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const usuarioSeleccionado = await Usuario.findByPk(id_usuario);

    if (!usuarioSeleccionado) {
      return res.status(404).json({
        mensaje: "El usuario ingrsado no fue encontrado en el sistema",
      });
    }

    const comprasUsuarios = await Plan_Compra.findAll({
      where: { id_usuario },
      include: [
        {
          model: Nombre_Plan,
          as: "nombreplan",
        },
      ],
      order: [["fecha_compra", "DESC"]],
    });

    if (!comprasUsuarios || comprasUsuarios.length === 0) {
      return res.status(200).json([]);
    }

    res.status(200).json(comprasUsuarios);
  } catch (error) {
    res.status(500).json({
      mensaje:
        "Ocurrio un error al intentar obtener las compras del usuario seleccionado",
      error: error.message,
    });
  }
});

module.exports = router;
