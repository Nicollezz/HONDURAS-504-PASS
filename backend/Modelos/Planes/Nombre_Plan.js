const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Nombre_Plan = sequelize.define(
  "Nombre_Plan",
  {
    id_nombre_plan: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_plan: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    precio_plan: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    dias_plan: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Nombre_Plan",
    timestamps: false,
  },
);

module.exports = Nombre_Plan;
