const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");
const Usuario = require("../Roles/Usuario");

const Administrador = sequelize.define(
  "Administrador",
  {
    id_admin: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    id_usuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "Administrador",
    timestamps: false,
  },
);

Administrador.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario" });

module.exports = Administrador;
