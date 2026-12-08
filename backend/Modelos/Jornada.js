const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const Jornada = sequelize.define('jornada', {
    id_jornada: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    hora_entrada: {
        type: DataTypes.TIME,
        allowNull: false
    },
    hora_salida: {
        type: DataTypes.TIME,
        allowNull: false
    },
    id_horario: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_unidad_transporte: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'Jornada',
    timestamps: false
});

module.exports = Jornada;