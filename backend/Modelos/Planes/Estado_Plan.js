const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Estado_Plan = sequelize.define(
  "Estado_Plan",
  {
    id_estado_plan: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_estado_plan: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "Estado_Plan",
    timestamps: false,
  },
);

module.exports = Estado_Plan;
