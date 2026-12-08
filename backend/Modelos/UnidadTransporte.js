const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const UnidadTransporte = sequelize.define('unidad_transporte', {
    id_unidad_transporte: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    placa: {
        type: DataTypes.STRING(15),
        allowNull: false,
        unique: true
    },
    capacidad: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_empresa: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'Unidad_Transporte',
    timestamps: false
});

module.exports = UnidadTransporte;