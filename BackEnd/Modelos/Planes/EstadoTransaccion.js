const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const EstadoTransaccion = sequelize.define(
  "Estado_Transaccion",
  {
    id_estado_transaccion: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_estado_transaccion: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "Estado_Transaccion",
    timestamps: false,
  },
);

module.exports = EstadoTransaccion;
