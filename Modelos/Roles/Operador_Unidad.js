const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Administrador = require("./Administrador");
const Unidad_Transporte = require("../Transporte/Unidad_Transporte");
const Usuario = require("../Roles/Usuario");

const Operador_Unidad = sequelize.define(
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

Operador_Unidad.belongsTo(Administrador, {
  foreignKey: "id_admin",
  as: "administrador",
});

Operador_Unidad.belongsTo(Unidad_Transporte, {
  foreignKey: "id_unidad_transporte",
  as: "unidadtransporte",
});

Operador_Unidad.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

module.exports = Operador_Unidad;
