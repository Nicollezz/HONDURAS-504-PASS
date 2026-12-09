const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Persona = sequelize.define(
  "Persona",
  {
    id_persona: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    segundo_nombre: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    apellido: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    segundo_apellido: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    telefono: {
      type: DataTypes.STRING(12),
      allowNull: false,
      unique: true,
    },
    correo_electronico: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },
    fecha_nacimiento: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    fecha_registro: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "Persona",
    timestamps: false,
  },
);

module.exports = Persona;
