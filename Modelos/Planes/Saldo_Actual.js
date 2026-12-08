const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Usuario = require("../Roles/Usuario");

const Saldo_Actual = sequelize.define(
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
      type: DataTypes.ENUM("Activo", "Expirado", "Sin Saldo"),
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

Saldo_Actual.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

module.exports = Saldo_Actual;
