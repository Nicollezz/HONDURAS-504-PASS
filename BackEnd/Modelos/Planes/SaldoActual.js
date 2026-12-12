const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const SaldoActual = sequelize.define(
  "Saldo_Actual",
  {
    id_saldo_actual: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    fecha_expiracion: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    estado_plan: {
      type: DataTypes.ENUM("Activo", "Expirado", "Sin Saldo", "Pendiente"),
      allowNull: false,
    },
    id_usuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "Saldo_Actual",
    timestamps: false,
  },
);

module.exports = SaldoActual;
