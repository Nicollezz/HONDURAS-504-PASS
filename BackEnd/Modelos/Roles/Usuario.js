const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Usuario = sequelize.define(
  "Usuario",
  {
    id_usuario: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      unique: true,
    },
    contrasena_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    estado_cuenta: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    id_rol_usuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_persona: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Usuario",
    timestamps: false,
  },
);

module.exports = Usuario;
