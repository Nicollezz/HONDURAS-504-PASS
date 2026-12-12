const sequelize = require("../../db/connection");

const Departamento = require("../Gestion_Destinos/Departamento");
const Municipio = require("../Gestion_Destinos/Municipio");
const Horario = require("../Operaciones/Horario");
const Jornada = require("../Operaciones/Jornada");
const Administrador = require("../Roles/Administrador");
const Usuario = require("../Roles/Usuario");
const RolUsuario = require("../Roles/RolUsuario");
const Persona = require("../Roles/Persona");
const NombrePlan = require("../Planes/NombrePlan");
const Ruta = require("../Operaciones/Ruta");
const EstadoServicio = require("../Operaciones/EstadoServicio");
const EstadoTransaccion = require("../Planes/EstadoTransaccion");
const EstadoPlan = require("../Planes/EstadoPlan");
const UnidadRuta = require("../Transporte/UnidadRuta");
const UnidadTransporte = require("../Transporte/UnidadTransporte");
const Destino = require("../Gestion_Destinos/Destino");
const Terminal = require("../Gestion_Destinos/Terminal");
const PlanCompra = require("../Planes/PlanCompra");
const SaldoActual = require("../Planes/SaldoActual");
const MetodoPago = require("../Planes/MetodoPago");
const Transaccion = require("../Planes/Transaccion");
const CodigoQR = require("../QR/CodigoQR");
const OperadorUnidad = require("../Roles/OperadorUnidad");
const Empresa = require("../Transporte/Empresa");
const Turno = require("../Transporte/Turno");

Municipio.belongsTo(Departamento, {
  foreignKey: "id_departamento",
  as: "departamento",
});

Municipio.hasMany(Terminal, {
  foreignKey: "id_municipio",
  as: "terminales",
});

Terminal.belongsTo(Municipio, {
  foreignKey: "id_municipio",
  as: "municipio",
});

Departamento.hasMany(Municipio, {
  foreignKey: "id_departamento",
  as: "municipio",
});

Terminal.hasMany(Destino, {
  foreignKey: "id_terminal",
  as: "destino",
});

Ruta.hasMany(Horario, {
  foreignKey: "id_ruta",
  as: "horario",
});

Destino.hasMany(Horario, {
  foreignKey: "id_destino",
  as: "horario",
});

PlanCompra.hasMany(Transaccion, {
  foreignKey: "id_plan_compra",
  as: "transaccion",
});

Usuario.hasMany(PlanCompra, {
  foreignKey: "id_usuario",
  as: "plancompra",
});

Horario.belongsTo(Ruta, {
  foreignKey: "id_ruta",
  as: "ruta",
});

Horario.belongsTo(Destino, {
  foreignKey: "id_destino",
  as: "destino",
});

Horario.belongsTo(Turno, {
  foreignKey: "id_turno",
  as: "turno",
});

Horario.belongsTo(EstadoServicio, {
  foreignKey: "id_estado_servicio",
  as: "estadoservicio",
});

Horario.belongsTo(Administrador, {
  foreignKey: "id_admin",
  as: "administrador",
});

Jornada.belongsTo(Horario, {
  foreignKey: "id_horario",
  as: "horario",
});

Jornada.belongsTo(UnidadTransporte, {
  foreignKey: "id_unidad_transporte",
  as: "unidadtransporte",
});

Horario.hasOne(Jornada, {
  foreignKey: "id_horario",
  as: "jornada",
});

UnidadTransporte.hasMany(Jornada, {
  foreignKey: "id_unidad_transporte",
  as: "jornadas",
});

UnidadRuta.belongsTo(UnidadTransporte, {
  foreignKey: "id_unidad_transporte",
  as: "unidadtransporte",
});

UnidadRuta.belongsTo(Ruta, {
  foreignKey: "id_ruta",
  as: "ruta",
});

Destino.belongsTo(Terminal, {
  foreignKey: "id_terminal",
  as: "terminales",
});

PlanCompra.belongsTo(NombrePlan, {
  foreignKey: "id_nombre_plan",
  as: "nombreplan",
});

PlanCompra.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

PlanCompra.belongsTo(EstadoPlan, {
  foreignKey: "id_estado_plan",
  as: "estadoplan",
});

SaldoActual.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

Transaccion.belongsTo(PlanCompra, {
  foreignKey: "id_plan_compra",
  as: "plancompra",
});

Transaccion.belongsTo(MetodoPago, {
  foreignKey: "id_metodo_pago",
  as: "metodopago",
});

Transaccion.belongsTo(EstadoTransaccion, {
  foreignKey: "id_estado_transaccion",
  as: "estadotransaccion",
});

CodigoQR.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

Administrador.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

OperadorUnidad.belongsTo(Administrador, {
  foreignKey: "id_admin",
  as: "administrador",
});

OperadorUnidad.belongsTo(UnidadTransporte, {
  foreignKey: "id_unidad_transporte",
  as: "unidadtransporte",
});

OperadorUnidad.belongsTo(Usuario, {
  foreignKey: "id_usuario",
  as: "usuario",
});

Usuario.belongsTo(RolUsuario, {
  foreignKey: "id_rol_usuario",
  as: "rolusuario",
});
Usuario.belongsTo(Persona, {
  foreignKey: "id_persona",
  as: "persona",
});

Persona.hasOne(Usuario, {
  foreignKey: "id_persona",
  as: "usuario",
});

UnidadTransporte.belongsTo(Empresa, {
  foreignKey: "id_empresa",
  as: "empresa",
});

module.exports = {
  sequelize,
  Departamento,
  Municipio,
  Horario,
  Jornada,
  Ruta,
  Destino,
  EstadoServicio,
  Administrador,
  UnidadTransporte,
  Terminal,
  NombrePlan,
  Usuario,
  EstadoPlan,
  PlanCompra,
  MetodoPago,
  EstadoTransaccion,
  Transaccion,
  OperadorUnidad,
  Empresa,
  SaldoActual,
  RolUsuario,
  Persona,
  CodigoQR,
  UnidadRuta,
  Turno,
};
