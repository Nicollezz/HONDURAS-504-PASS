const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Municipio = sequelize.define(
  "Municipio",
  {
    id_municipio: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_municipio: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    id_departamento: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Municipio",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["nombre_municipio", "id_departamento"],
      },
    ],
  },
);

module.exports = Municipio;
