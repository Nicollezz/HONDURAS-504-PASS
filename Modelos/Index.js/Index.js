const sequelize = require("../../db/connection");
const Departamento = require("../Gestion_Destinos/Departamento");
const Municipio = require("../Gestion_Destinos/Municipio");

Municipio.belongsTo(Departamento, {
  foreignKey: "id_departamento",
  as: "Departamento",
});

Departamento.hasMany(Municipio, {
  foreignKey: "id_departamento",
  as: "municipio",
});

module.exports = { sequelize, Departamento, Municipio };
