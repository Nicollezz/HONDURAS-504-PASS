const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const EstadoServicio = sequelize.define('estado_servicio', {
    estado_servicio: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre_estado_servicio: {
        type: DataTypes.STRING(100),
        allowNull: false
    }
}, {
    tableName: 'Estado_Servicio',
    timestamps: false
});

module.exports = EstadoServicio;