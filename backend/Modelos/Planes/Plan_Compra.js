const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Nombre_Plan = require("./Nombre_Plan");
const Usuario = require("./../Roles/Usuario");
const Estado_Plan = require("./Estado_Plan");

const Plan_Compra = sequelize.define(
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

Plan_Compra.belongsTo(Nombre_Plan, {
  foreignKey: "id_nombre_plan",
  as: "nombreplan",
});

Plan_Compra.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

Plan_Compra.belongsTo(Estado_Plan, {
  foreignKey: "id_estado_plan",
  as: "estadoplan",
});

module.exports = Plan_Compra;
