const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const Destino = sequelize.define('destino', {
    id_destino: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    punto_partida: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    punto_llegada: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    tiempo_ruta: {
        type: DataTypes.TIME,
        allowNull: false
    },
    id_departamento: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_municipio: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_terminal: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'Destino',
    timestamps: false
});

module.exports = Destino;