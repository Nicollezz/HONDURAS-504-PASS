const express = require("express");
const router = express.Router();
const sequelize = require("../../db/connection");
const { authlogin } = require("../../automiddleware/autho_login");

const {
  NombrePlan,
  SaldoActual,
  EstadoPlan,
  PlanCompra,
  Usuario,
} = require("../../Modelos/Index/Index");

// Consultar una compra especifica
router.get("/plancompra/:id_plan_compra", authlogin, async (req, res) => {
  try {
    const { id_plan_compra } = req.params;

    const compraEspecifica = await PlanCompra.findOne({
      where: { id_plan_compra },
      include: [
        {
          model: NombrePlan,
          as: "nombreplan",
        },
        {
          model: Usuario,
          as: "usuario",
          attributes: {
            exclude: ["contrasena_hash"],
          },
        },
        {
          model: EstadoPlan,
          as: "estadoplan",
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

// Consultar el historial de compras de un usuario en especifico
router.get("/plancompra/usuario/:id_usuario", authlogin, async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const usuarioSeleccionado = await Usuario.findByPk(id_usuario);

    if (!usuarioSeleccionado) {
      return res.status(404).json({
        mensaje: "El usuario ingrsado no fue encontrado en el sistema",
      });
    }

    const comprasUsuarios = await PlanCompra.findAll({
      where: { id_usuario },
      include: [
        {
          model: NombrePlan,
          as: "nombreplan",
        },
        {
          model: Usuario,

          as: "usuario",
          attributes: {
            exclude: ["contrasena_hash"],
          },
        },
        {
          model: EstadoPlan,
          as: "estadoplan",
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

// Realizar la compra del plan seleccionado
router.post("/comprarsaldo", authlogin, async (req, res) => {
  let purchaseplan;
  try {
    purchaseplan = await sequelize.transaction();
    const { id_nombre_plan } = req.body;
    const { id_usuario } = req.user;

    const newplan = await NombrePlan.findByPk(id_nombre_plan, {
      transaction: purchaseplan,
    });

    if (!newplan) {
      await purchaseplan.rollback();
      return res.status(400).json({
        mensaje: "No se pudo obtener el plan seleccionado",
      });
    }

    const saldo = await SaldoActual.findOne({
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

    const estadoCompra = await EstadoPlan.findOne({
      where: {
        nombre_estado_plan: compraPendiente ? "Pendiente" : "Activo",
      },
      transaction: purchaseplan,
    });

    if (!estadoCompra) {
      await purchaseplan.rollback();
      return res.status(400).json({ mensaje: "No se encontro el estado" });
    }

    const newPurchase = await PlanCompra.create(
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
      saldoActualizado = await SaldoActual.create(
        {
          fecha_expiracion,
          estado_plan: "Pendiente",
          id_usuario,
        },
        { transaction: purchaseplan },
      );
    } else {
      await saldo.update(
        {
          fecha_expiracion,
          estado_plan: "Pendiente",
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
module.exports = router;
