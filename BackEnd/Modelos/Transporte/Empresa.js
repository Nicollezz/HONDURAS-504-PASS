const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Empresa = sequelize.define(
  "Empresa",
  {
    id_empresa: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_empresa: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "Empresa",
    timestamps: false,
  },
);

module.exports = Empresa;
