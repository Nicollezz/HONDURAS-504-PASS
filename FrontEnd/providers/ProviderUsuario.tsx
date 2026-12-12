"use client";
import React, { useContext, useState } from "react";
import axios from "axios";
import { Plantilla } from "../app/Modelos/Plantilla";
import { Usuario, RolUsuario } from "../app/Modelos/Usuario";
import { ContextUsuario } from "../context/ContextUsuario";
import { useAuthContext } from "./AuthProvider";
import Swal from "sweetalert2";

export default function ProviderUsuario({ children }: Plantilla) {
  const [listaUsuarios, setListaUsuarios] = useState<Usuario[]>([]);
  const [listaRoles, setListaRoles] = useState<RolUsuario[]>([]);
  const { token } = useAuthContext();

  const [id_usuario, setIdUsuario] = useState<number>(0);
  const [nombre, setNombre] = useState<string>("");
  const [segundo_nombre, setSegundoNombre] = useState<string>("");
  const [apellido, setApellido] = useState<string>("");
  const [segundo_apellido, setSegundoApellido] = useState<string>("");
  const [correo_electronico, setCorreoElectronico] = useState<string>("");
  const [telefono, setTelefono] = useState<string>("");
  const [fecha_nacimiento, setFechaNacimiento] = useState<string>("");
  const [contrasena, setContrasena] = useState<string>("");
  const [id_rol_usuario, setIdRolUsuario] = useState<number>(3);
  const [perfilUsuario, setperfilUsuario] = useState<Usuario | null>(null);

  async function cargarRoles() {
    try {
      const res = await axios.get<RolUsuario[]>(
        "http://localhost:5000/api/rolusuario",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setListaRoles(res.data);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al cargar los roles",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }
  //Para perfil Administrador
  async function cargarUsuarios() {
    try {
      if (!token) {
        alert("No se inicio sesion autenticada");
        return;
      }

      const res = await axios.get<Usuario[]>(
        "http://localhost:5000/api/usuario",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setListaUsuarios(res.data);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al cargar los usuarios",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }

  // para Perfil Usuario
  async function cargarPerfilUsuario() {
    try {
      if (!token) {
        alert("No se inicio sesion autenticada");
        return;
      }

      const res = await axios.get<Usuario>(
        "http://localhost:5000/api/usuario/perfil",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setperfilUsuario(res.data);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al cargar los perfiles",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }

  function handleEditar(usuario: Usuario) {
    setIdUsuario(usuario.id_usuario);
    setNombre(usuario.persona.nombre);
    setSegundoNombre(usuario.persona.segundo_nombre ?? "");
    setApellido(usuario.persona.apellido);
    setSegundoApellido(usuario.persona.segundo_apellido ?? "");
    setCorreoElectronico(usuario.persona.correo_electronico);
    setTelefono(usuario.persona.telefono);
    setFechaNacimiento(usuario.persona.fecha_nacimiento.split("T")[0]);
    setIdRolUsuario(usuario.id_rol_usuario);
    setContrasena("");
  }

  async function handleDelete(id: number) {
    try {
      if (!token) {
        Swal.fire({
          icon: "warning",
          title: "Sesion no valida",
          text: "Inicia sesion con tu correo y contraseña valido.",
          confirmButtonColor: "#EF4444",
        });
        return;
      }

      await axios.delete(`http://localhost:5000/api/usuario/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Usuario eliminado");

      Swal.fire({
        icon: "success",
        title: "Usuario Desactivado",
        text: "El usuario ha sido desactivado exitosamente",
        confirmButtonColor: "#EF4444",
      });
      cargarUsuarios();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al eliminiar el usuario",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }

  return (
    <ContextUsuario.Provider
      value={{
        listaUsuarios,
        perfilUsuario,
        listaRoles,
        id_usuario,
        nombre,
        segundo_nombre,
        apellido,
        segundo_apellido,
        correo_electronico,
        telefono,
        fecha_nacimiento,
        contrasena,
        id_rol_usuario,
        setIdUsuario,
        setNombre,
        setSegundoNombre,
        setApellido,
        setSegundoApellido,
        setCorreoElectronico,
        setTelefono,
        setFechaNacimiento,
        setContrasena,
        setIdRolUsuario,
        cargarPerfilUsuario,
        cargarRoles,
        cargarUsuarios,
        handleEditar,
        handleDelete,
      }}
    >
      {children}
    </ContextUsuario.Provider>
  );
}

export function useContextUsuario() {
  return useContext(ContextUsuario);
}
