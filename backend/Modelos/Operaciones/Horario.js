const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Administrador = require("../Roles/Administrador");
const Destino = require("../Gestion_Destinos/Destino");
const Ruta = require("./Ruta");
const Turno = require("./../Transporte/Turno");
const Estado_Servicio = require("./Estado_Servicio");

const Horario = sequelize.define(
  "Horario",
  {
    id_horario: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      autoIncrement: true,
    },
    fecha_laboral: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    id_admin: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_destino: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_ruta: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_turno: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_estado_servicio: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Horario",
    timestamps: false,
  },
);

Horario.belongsTo(Administrador, {
  foreignKey: "id_admin",
  as: "administrador",
});

Horario.belongsTo(Destino, {
  foreignKey: "id_destino",
  as: "destino",
});

Horario.belongsTo(Ruta, {
  foreignKey: "id_ruta",
  as: "ruta",
});

Horario.belongsTo(Turno, {
  foreignKey: "id_turno",
  as: "turno",
});

Horario.belongsTo(Estado_Servicio, {
  foreignKey: "id_estado_servicio",
  as: "estadoservicio",
});

module.exports = Horario;
