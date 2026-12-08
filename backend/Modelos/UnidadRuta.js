const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const UnidadRuta = sequelize.define('unidad_ruta', {
    id_unidad_transporte: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false
    },
    id_ruta: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false
    }
}, {
    tableName: 'Unidad_Ruta',
    timestamps: false
});

module.exports = UnidadRuta;