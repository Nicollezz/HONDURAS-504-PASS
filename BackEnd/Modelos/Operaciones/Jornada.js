const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Jornada = sequelize.define(
  "Jornada",
  {
    id_jornada: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    id_horario: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    id_unidad_transporte: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Jornada",
    timestamps: false,
  },
);

module.exports = Jornada;
