const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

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

module.exports = Unidad_Ruta;
