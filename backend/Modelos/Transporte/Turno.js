const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Turno = sequelize.define(
  "Turno",
  {
    id_turno: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    tipo_turno: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    turno_entrada: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    turno_salida: {
      type: DataTypes.TIME,
      allowNull: false,
    },
  },
  {
    tableName: "Turno",
    timestamps: false,
  },
);

module.exports = Turno;
