const express = require("express");
const router = express.Router();

const {
  Destino,
  Terminal,
  Municipio,
  Departamento,
} = require("../../Modelos/Index/Index");

//Consultar todos los destinos
router.get("/destino", async (req, res) => {
  try {
    const consultardestinos = await Destino.findAll({
      include: [
        {
          model: Terminal,
          as: "terminales",
          include: [
            {
              model: Municipio,
              as: "municipio",
              include: [
                {
                  model: Departamento,
                  as: "departamento",
                },
              ],
            },
          ],
        },
      ],
    });

    res.status(200).json(consultardestinos);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener los destinos",
      error: error.message,
    });
  }
});

//Consultar el destino por id_destino
router.get("/destino/:id_destino", async (req, res) => {
  try {
    const id_destino = Number(req.params.id_destino);

    if (!Number.isInteger(id_destino) || id_destino <= 0) {
      return res
        .status(400)
        .json({ mensaje: "El destino tiene que ser un entero positivo" });
    }

    const destinoSeleccionado = await Destino.findByPk(id_destino, {
      include: [
        {
          model: Terminal,
          as: "terminales",
          include: [
            {
              model: Municipio,
              as: "municipio",
              include: [
                {
                  model: Departamento,
                  as: "departamento",
                },
              ],
            },
          ],
        },
      ],
    });

    if (!destinoSeleccionado) {
      return res.status(404).json({
        mensaje: "El destino seleccionado no se encontro",
      });
    }

    res.status(200).json(destinoSeleccionado);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener los destinos",
      error: error.message,
    });
  }
});

//Consultar el destino por id_terminal
router.get("/destino/terminal/:id_terminal", async (req, res) => {
  try {
    const id_terminal = Number(req.params.id_terminal);

    if (!Number.isInteger(id_terminal) || id_terminal <= 0) {
      return res.status(400).json({
        mensaje: "La terminal ingresada tiene que ser un entero positivo",
      });
    }

    const terminalSeleccionada = await Terminal.findByPk(id_terminal);

    if (!terminalSeleccionada) {
      return res.status(404).json({
        mensaje: "La terminal seleccionado no se encontro",
      });
    }

    const destinoSeleccionado = await Destino.findAll({
      where: { id_terminal },
      include: [
        {
          model: Terminal,
          as: "terminales",
          include: [
            {
              model: Municipio,
              as: "municipio",
              include: [
                {
                  model: Departamento,
                  as: "departamento",
                },
              ],
            },
          ],
        },
      ],
    });

    res.status(200).json(destinoSeleccionado);
  } catch (error) {
    res.status(500).json({
      message: "Ocurrio un error al intentar obtener la terminal seleccionada",
      error: error.message,
    });
  }
});

module.exports = router;
