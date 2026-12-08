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
const estadoServicio = require("./Router/Operaciones/estado_servicio.router");
const horario = require("./Router/Operaciones/horario.router");
const jornada = require("./Router/Operaciones/jornada.router");

// Planes
const plancompra = require("./Router/Planes/plancompra.router");
const planes = require("./Router/Planes/planes.router");

// QR
const qrCode = require("./Router/QR/qr.router");

// Roles
const login = require("./Router/Roles/login.router");
const rolesUsuario = require("./Router/Roles/roles.router");
const usuario = require("./Router/Roles/usuario.router");

// Rutas
const rutas = require("./Router/Rutas/rutas.router");

// Saldo
const saldo = require("./Router/Saldo/saldo.router");

// Transaccion
const transaccion = require("./Router/Transaccion/transaccion.router");

// Transporte
const empresa = require("./Router/Transporte/empresa.router");
const unidadRuta = require("./Router/Transporte/unidad_ruta.router");
const unidadTransporte = require("./Router/Transporte/unidad_transporte.router");

// EndPoints
app.use("/api/", departamento);
app.use("/api/", destino);
app.use("/api/", municipio);

app.use("/api/", estadoServicio);
app.use("/api/", horario);
app.use("/api/", jornada);

app.use("/api/", plancompra);
app.use("/api/", planes);

app.use("/api/", qrCode);

app.use("/api/", login);
app.use("/api/", rolesUsuario);
app.use("/api/", usuario);

app.use("/api/", rutas);

app.use("/api/", saldo);

app.use("/api/", transaccion);

app.use("/api/", empresa);
app.use("/api/", unidadRuta);
app.use("/api/", unidadTransporte);

// Ports Listening
app.listen(5000, () => {
  console.log("Aplicacion ejecutando en puerto 5000");
});
