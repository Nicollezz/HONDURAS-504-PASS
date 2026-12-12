const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Departamento = sequelize.define(
  "Departamento",
  {
    id_departamento: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_departamento: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    zona_hn: {
      type: DataTypes.ENUM("Zona Norte", "Zona Centro Sur", "Zona Litoral"),
      allowNull: false,
    },
  },
  {
    tableName: "Departamento",
    timestamps: false,
  },
);

module.exports = Departamento;
