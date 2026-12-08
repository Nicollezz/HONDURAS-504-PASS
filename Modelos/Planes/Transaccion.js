const { DataTypes } = require("sequelize");
const sequelize = require("../../db/connection");

const Plan_Compra = require("./Plan_Compra");
const Metodo_Pago = require("./Metodo_Pago");
const Estado_Transaccion = require("./Estado_Transaccion");

const Transaccion = sequelize.define(
  "Transaccion",
  {
    id_transaccion: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    fecha_transaccion: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    numero_referencia: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    monto_transaccion: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    id_plan_compra: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_metodo_pago: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_estado_transaccion: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "Transaccion",
    timestamps: false,
  },
);

Transaccion.belongsTo(Plan_Compra, {
  foreignKey: "id_plan_compra",
  as: "plancompra",
});

Transaccion.belongsTo(Metodo_Pago, {
  foreignKey: "id_metodo_pago",
  as: "metodopago",
});

Transaccion.belongsTo(Estado_Transaccion, {
  foreignKey: "id_estado_transaccion",
  as: "estadotransaccion",
});

module.exports = Transaccion;
