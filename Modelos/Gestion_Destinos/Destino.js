const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Terminal = require("./Terminal");

const Destino = sequelize.define(
  "Destino",
  {
    id_destino: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    punto_partida: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    punto_llegada: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    tiempo_ruta: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    id_terminal: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Destino",
    timestamps: false,
  },
);

Destino.belongsTo(Terminal, {
  foreignKey: "id_terminal",
  as: "terminal",
});

module.exports = Destino;
