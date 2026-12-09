const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Unidad_Transporte = require("../Transporte/Unidad_Transporte");
const Ruta = require("./../Operaciones/Ruta");

const Unidad_Ruta = sequelize.define(
  "Unidad_Ruta",

  {
    id_unidad_transporte: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    id_ruta: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
  },
  {
    tableName: "Unidad_Ruta",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["id_unidad_transporte", "id_ruta"],
      },
    ],
  },
);

Unidad_Ruta.belongsTo(Unidad_Transporte, {
  foreignKey: "id_unidad_transporte",
  as: "unidadtransporte",
});

Unidad_Ruta.belongsTo(Ruta, {
  foreignKey: "id_ruta",
  as: "ruta",
});

module.exports = Unidad_Ruta;
