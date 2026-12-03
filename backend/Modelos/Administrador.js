const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const Administrador = sequelize.define('administrador', {
    id_admin: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_rol_usuario: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_persona: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'Administrador',
    timestamps: false
});

module.exports = Administrador;