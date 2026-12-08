const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Usuario = require("../Roles/Usuario");

const Codigo_Qr = sequelize.define(
  "Codigo_QR",
  {
    id_codigo_qr: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: true,
    },
    estado_qr: {
      type: DataTypes.ENUM("Activo", "Usado", "Cancelado", "Expirado"),
      allowNull: false,
      defaultValue: "Activo",
    },
    tiempo_qr: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    token_qr: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },

    fecha_creacion: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    fecha_expiracion: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    fecha_uso: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    id_usuario: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Codigo_QR",
    timestamps: false,
  },
);

Codigo_Qr.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

module.exports = Codigo_Qr;
