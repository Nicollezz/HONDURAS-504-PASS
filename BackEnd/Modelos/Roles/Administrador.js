const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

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

module.exports = Administrador;
