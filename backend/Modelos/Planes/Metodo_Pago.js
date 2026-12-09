const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Metodo_Pago = sequelize.define(
  "Metodo_Pago",
  {
    id_metodo_pago: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_metodo_pago: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "Metodo_Pago",
    timestamps: false,
  },
);

module.exports = Metodo_Pago;
