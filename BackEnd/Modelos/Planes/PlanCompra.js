const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const PlanCompra = sequelize.define(
  "Plan_Compra",
  {
    id_plan_compra: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    fecha_inicio: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    fecha_compra: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    fecha_expiracion: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    dias_comprados: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    precio_pagado: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    id_nombre_plan: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_usuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_estado_plan: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Plan_Compra",
    timestamps: false,
  },
);

module.exports = PlanCompra;
