const express = require("express");
const router = express.Router();
const crypto = require("crypto");

const { authlogin } = require("../../automiddleware/autho_login");

const { CodigoQR } = require("../../Modelos/Index/Index");

// GENERAR CODIGO QR
router.post("/CodigoQR/generar", authlogin, async (req, res) => {
  try {
    const { id_usuario } = req.body;

    if (!id_usuario) {
      return res.status(400).json({
        mensaje: "Usuario no especificado",
      });
    }

    // Desactivar códigos anteriores del usuario
    await CodigoQR.update(
      { estado_qr: "Cancelado" },
      { where: { id_usuario, estado_qr: "Activo" } },
    );

    // Generar token aleatorio
    const token = crypto.randomBytes(32).toString("hex");

    const fechaCreacion = new Date();

    // Duración de cinco minutos
    const duracion = 300;

    const fechaExpiracion = new Date(fechaCreacion.getTime() + duracion * 1000);

    const nuevoQR = await CodigoQR.create({
      estado_qr: "Activo",
      tiempo_qr: duracion,
      token_qr: token,
      fecha_creacion: fechaCreacion,
      fecha_expiracion: fechaExpiracion,
      fecha_uso: null,
      id_usuario: id_usuario,
    });

    res.status(201).json({
      mensaje: "QR generado correctamente",
      token_qr: nuevoQR.token_qr,
      tiempo_qr: duracion,
      fecha_expiracion: fechaExpiracion,
    });
  } catch (error) {
    console.error("Error al generar QR:", error);
    res.status(500).json({
      mensaje: "Error al generar el código QR",
      error: error.message,
    });
  }
});

// VALIDAR CODIGO QR
router.post("/CodigoQR/validar", authlogin, async (req, res) => {
  try {
    const { token_qr } = req.body;

    if (!token_qr) {
      return res.status(400).json({
        mensaje: "Token no proporcionado",
      });
    }

    const qr = await CodigoQR.findOne({
      where: {
        token_qr: token_qr,
        estado_qr: "Activo",
      },
    });

    if (!qr) {
      return res.status(400).json({
        mensaje: "Código QR inválido o ya utilizado",
      });
    }

    const ahora = new Date();

    if (ahora >= new Date(qr.fecha_expiracion)) {
      await qr.update({ estado_qr: "Expirado" });

      return res.status(400).json({
        mensaje: "El código QR ha expirado",
      });
    }

    await qr.update({
      estado_qr: "Usado",
      fecha_uso: ahora,
    });

    res.status(200).json({
      mensaje: "Pase exitoso",
    });
  } catch (error) {
    console.error("Error al validar QR:", error);
    res.status(500).json({
      mensaje: "Error al validar el código QR",
      error: error.message,
    });
  }
});

module.exports = router;
