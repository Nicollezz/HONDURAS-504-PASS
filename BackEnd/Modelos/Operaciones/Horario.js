const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Horario = sequelize.define(
  "Horario",
  {
    id_horario: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      autoIncrement: true,
    },
    fecha_laboral: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    precio: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    id_admin: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_destino: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_ruta: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_turno: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_estado_servicio: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Horario",
    timestamps: false,
  },
);

module.exports = Horario;
