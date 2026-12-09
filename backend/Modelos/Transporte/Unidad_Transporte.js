const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Empresa = require("./Empresa");

const Unidad_Transporte = sequelize.define(
  "Unidad_Transporte",
  {
    id_unidad_transporte: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    placa: {
      type: DataTypes.STRING(15),
      allowNull: false,
      unique: true,
    },
    capacidad: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_empresa: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Unidad_Transporte",
    timestamps: false,
  },
);

Unidad_Transporte.belongsTo(Empresa, {
  foreignKey: "id_empresa",
  as: "empresa",
});

module.exports = Unidad_Transporte;
