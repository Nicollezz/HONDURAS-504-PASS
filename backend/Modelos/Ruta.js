const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const Ruta = sequelize.define('ruta', {
    id_ruta: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre_ruta: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    ruta_activa: {
        type: DataTypes.BOOLEAN,
        allowNull: false
    }
}, {
    tableName: 'Ruta',
    timestamps: false
});

module.exports = Ruta;