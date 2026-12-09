const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Horario = require("./Horario");
const Operador_Unidad = require("../Roles/Operador_Unidad");

const Jornada = sequelize.define(
  "Jornada",
  {
    id_jornada: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    id_horario: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    id_operador_unidad: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Jornada",
    timestamps: false,
  },
);

Jornada.belongsTo(Horario, {
  foreignKey: "id_horario",
  as: "horario",
});

Jornada.belongsTo(Operador_Unidad, {
  foreignKey: "id_operador_unidad",
  as: "operadorunidad",
});

module.exports = Jornada;
