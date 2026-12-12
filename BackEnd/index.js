const express = require("express");
var cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

// Routers

// Gestion
const departamento = require("./Router/Gestion/departamento.router");
const destino = require("./Router/Gestion/destino.router");
const municipio = require("./Router/Gestion/municipio.router");

//Operaciones
const estadoservicio = require("./Router/Operaciones/estadoservicio.router");
const horario = require("./Router/Operaciones/horario.router");
const jornada = require("./Router/Operaciones/jornada.router");

// Planes
const plancompra = require("./Router/Planes/plancompra.router");
const planes = require("./Router/Planes/planes.router");

// QR
const CodigoQR = require("./Router/QR/CodigoQR");

// Roles
const login = require("./Router/Roles/login.router");
const rolusuario = require("./Router/Roles/roles.router");
const usuario = require("./Router/Roles/usuario.router");

// Rutas
const rutas = require("./Router/Rutas/rutas.router");

// Saldo
const saldo = require("./Router/Saldo/saldo.router");

// Transaccion
const transacciones = require("./Router/Transaccion/transaccion.router");

// Transporte
const empresa = require("./Router/Transporte/empresa.router");
const turno = require("./Router/Transporte/turno.router");
const unidadRuta = require("./Router/Transporte/unidadruta.router");
const unidadTransporte = require("./Router/Transporte/unidadtransporte.router");

// EndPoints
app.use("/api/", departamento);
//==============================
// Departamentos
// GET   /departamentos
// GET   /departamentos/:id_departamento
//==============================

app.use("/api/", destino);
//==============================
// Destinos
// GET /destino
// GET /destino/:id_destino
// GET /destino/terminal/:id_terminal
//==============================

app.use("/api/", municipio);
//==============================
// Municipio
// GET /municipios
// GET /municipios/departamento/:id_departamento
// GET /municipios/:id_municipio
//==============================

app.use("/api/", estadoservicio);
//==============================
// Estado Servicio
// GET /estadoservicio
// GET /estadoservicio/:id_estado_servicio
//==============================

app.use("/api/", horario);
//==============================
// Horarios
// GET     /horario
// GET     /horario/:id_horario
// POST    /horario
// PUT     /horario/:id:horario
// DELETE  /horario/:id_horario
//==============================

app.use("/api/", jornada);
//==============================
// Jornada
// GET  /jornada
// GET  /jornada/:id_jornada
// POST /jornada
// PUT /jornada/:id_jornada
// DELETE /jornada/:id_jornada
//==============================

app.use("/api/", plancompra);
//==============================
// Plan Compra
// GET /plancompra/:id_plan_compra
// GET /plancompra/usuario/id_id_usuario
// POST /comprarsaldo
//==============================

app.use("/api/", planes);
//==============================
// Planes
// GET /planes
// GET /planes/:id_plan
// POST /insertarplannuevo
// PUT /actualizarplan/:id_plan
//==============================

app.use("/api/", CodigoQR);
//==============================
// QR
// POST /CodigoQR/generar
// POST /CodigoQR/validar
//==============================

app.use("/api/", login);
//==============================
// Login
// POST /login
//==============================

app.use("/api/", rolusuario);
//==============================
// ROL
// GET /rolusuario
// GET /consultarroles/:id_usuario
//==============================

app.use("/api/", usuario);
//==============================
// Usuario
// GET /usuario  (Admin)
// GET /usuario/perfil (Usuarios)
// POST /usuario (Admin)
// POST /registro  (Usuarios)
// PUT /usuario/:id_usuario
// DELETE /usuario/:id_usuario
//==============================

app.use("/api/", rutas);
//==============================
// RUTA
// GET /ruta
// POST /ruta
// PuT /ruta/:id_ruta
// DELETE /ruta/:id_ruta
//==============================

app.use("/api/", saldo);
//==============================
// SALDO
// GET /saldo/:id_usuario
//==============================

app.use("/api/", transacciones);
//==============================
//Transaccion
// GET /transacciones
// GET /transacciones/usuario/:id_usuario
// GET /transacciones/:id_transaccion
//==============================

app.use("/api/", empresa);
//==============================
//Empresa
// GET /empresas
// GET /empresas/:id_empresa
//==============================

app.use("/api/", turno);
//==============================
// Turno
// GET /turno
// GET /turno/:id_turno
//==============================

app.use("/api/", unidadRuta);
//==============================
// Unidad Ruta
// GET /unidadruta
// GET /unidadruta/unidad/:id_unidad_transporte
//==============================

app.use("/api/", unidadTransporte);
//==============================
// Unidad Transporte
// GET /unidadtransporte
// GET /unidadtransprote/:id_unidad_transporte
// GET /unidadtransporte/empresa/:id_empresa
//==============================

// Ports Listening
app.listen(5000, () => {
  console.log("Aplicacion ejecutando en puerto 5000");
});
