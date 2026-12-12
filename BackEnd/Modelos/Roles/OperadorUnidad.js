const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const OperadorUnidad = sequelize.define(
  "Operador_Unidad",
  {
    id_operador_unidad: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    asignado_disponible: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    id_admin: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_unidad_transporte: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_usuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Operador_Unidad",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["id_unidad_transporte", "id_usuario"],
      },
    ],
  },
);

module.exports = OperadorUnidad;
