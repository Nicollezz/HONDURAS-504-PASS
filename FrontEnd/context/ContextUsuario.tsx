/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { createContext } from "react";
import { Usuario, RolUsuario } from "../app/Modelos/Usuario";

export const ContextUsuario = createContext({
  listaUsuarios: [] as Usuario[],
  listaRoles: [] as RolUsuario[],
  perfilUsuario: null as Usuario | null,
  id_usuario: 0,
  nombre: "",
  segundo_nombre: "",
  apellido: "",
  segundo_apellido: "",
  telefono: "",
  correo_electronico: "",
  fecha_nacimiento: "",
  contrasena: "",
  id_rol_usuario: 3,
  setIdUsuario: (id: number) => {},
  setNombre: (nombre: string) => {},
  setSegundoNombre: (nombre: string) => {},
  setApellido: (apellido: string) => {},
  setSegundoApellido: (apellido: string) => {},
  setCorreoElectronico: (correo: string) => {},
  setTelefono: (telefono: string) => {},
  setFechaNacimiento: (fecha: string) => {},
  setContrasena: (contrasena: string) => {},
  setIdRolUsuario: (idRol: number) => {},
  cargarPerfilUsuario: () => {},
  cargarRoles: () => {},
  cargarUsuarios: () => {},
  handleEditar: (usuario: Usuario) => {},
  handleDelete: (id: number) => {},
});
