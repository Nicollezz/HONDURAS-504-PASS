const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const UnidadTransporte = sequelize.define(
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
    marca: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    modelo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    año: {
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

module.exports = UnidadTransporte;
