const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Estado_Servicio = sequelize.define(
  "Estado_Servicio",
  {
    id_estado_servicio: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_estado_servicio: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "Estado_Servicio",
    timestamps: false,
  },
);

module.exports = Estado_Servicio;
