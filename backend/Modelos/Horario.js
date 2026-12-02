const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');

const Horario = sequelize.define('horario', {
    id_horario: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    precio: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    fecha_laboral: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    id_admin: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_destino: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_ruta: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    estado_servicio: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'Horario',
    timestamps: false
});

module.exports = Horario;