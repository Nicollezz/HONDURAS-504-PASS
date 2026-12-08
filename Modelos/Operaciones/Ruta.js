const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Ruta = sequelize.define(
  "Ruta",
  {
    id_ruta: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_ruta: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    ruta_activa: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: "Ruta",
    timestamps: false,
  },
);

module.exports = Ruta;
