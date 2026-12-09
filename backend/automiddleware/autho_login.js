const jwtoken = require("jsonwebtoken");

require("dotenv").config();

const authlogin = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res
      .status(401)
      .json({ mensaje: "Error al intentar obtener el token" });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ mensaje: "El token ingresado no es correcto" });
  }

  jwtoken.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({ mensaje: "El token fue invalido" });
    }
    req.user = user;
    next();
  });
};

const esAdmin = (req, res, next) => {
  if (req.user.id_rol_usuario !== 1) {
    return res.status(403).json({ mensaje: "Acceso denegado" });
  }
  next();
};

module.exports = { authlogin, esAdmin };
