const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const RolUsuario = require("./RolUsuario");
const Persona = require("./Persona");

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

Usuario.belongsTo(RolUsuario, {
  foreignKey: "id_rol_usuario",
  as: "rol",
});
Usuario.belongsTo(Persona, {
  foreignKey: "id_persona",
  as: "persona",
});

module.exports = Usuario;
