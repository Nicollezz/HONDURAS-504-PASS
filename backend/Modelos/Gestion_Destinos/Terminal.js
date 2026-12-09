const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Municipio = require("./Municipio");

const Terminal = sequelize.define(
  "Terminal",
  {
    id_terminal: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre_terminal: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
    id_municipio: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Terminal",
    timestamps: false,
  },
);

Terminal.belongsTo(Municipio, { foreignKey: "id_municipio", as: "municipio" });

module.exports = Terminal;
