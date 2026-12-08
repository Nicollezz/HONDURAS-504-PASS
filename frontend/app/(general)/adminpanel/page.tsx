"use client";
import { useAuthContext } from "@/providers/AuthProvider";
import { RolUsuario, Usuario } from "../../Modelos/Usuario";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import Swal from "sweetalert2";

export default function UsuariosPage() {
  const { usuarioSesion, cerrarSesion, token } = useAuthContext();
  const router = useRouter();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<RolUsuario[]>([]);

  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [nombre, setNombre] = useState<string>("");
  const [segundonombre, setSegundoNombre] = useState<string>("");
  const [apellido, setApellido] = useState<string>("");
  const [segundoapellido, setSegundoApellido] = useState<string>("");
  const [correo_electronico, setCorreoElectronico] = useState<string>("");
  const [telefono, setTelefono] = useState<string>("");
  const [fecha_nacimiento, setFechaNacimiento] = useState<string>("");
  const [contrasena, setContrasena] = useState<string>("");
  const [id_rol_usuario, setIdRolUsuario] = useState<number>(3);

  async function cargarUsuarios() {
    try {
      const res = await axios.get<Usuario[]>(
        "http://localhost:5000/api/usuario",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setUsuarios(res.data);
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

  useEffect(() => {
    if (!usuarioSesion) {
      router.push("/");
      return;
    }

    async function cargarRoles() {
      try {
        const res = await axios.get<RolUsuario[]>(
          "http://localhost:5000/api/roles",
        );
        setRoles(res.data);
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

    cargarUsuarios();
    cargarRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuarioSesion, token, router]);

  if (!usuarioSesion || usuarioSesion.id_rol_usuario !== 1) {
    return null;
  }

  function limpiarFormulario() {
    setIdEditando(null);
    setNombre("");
    setSegundoNombre("");
    setApellido("");
    setSegundoApellido("");
    setCorreoElectronico("");
    setTelefono("");
    setFechaNacimiento("");
    setContrasena("");
    setIdRolUsuario(3);
  }

  async function guardarUsuario() {
    try {
      if (
        !nombre.trim() ||
        !apellido.trim() ||
        !correo_electronico.trim() ||
        !telefono.trim() ||
        !fecha_nacimiento.trim()
      ) {
        Swal.fire({
          icon: "warning",
          title: "¡Campos Vacios!",
          text: "Uno o todos los campos estan vacio, intenta de nuevo.",
          confirmButtonColor: "#F97316",
        });
        return;
      }

      if (idEditando != null) {
        const res = await axios.put(
          `http://localhost:5000/api/usuario/${idEditando}`,
          {
            nombre,
            segundonombre,
            apellido,
            segundoapellido,
            correo_electronico,
            telefono,
            fecha_nacimiento,
            contrasena,
            id_rol_usuario,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.status === 200) {
          Swal.fire({
            icon: "success",
            title: "Usuario Actualizado",
            text: "El usuario seleccionado ha sido actualizado exitosamente",
            confirmButtonColor: "#0891B2",
          });
          limpiarFormulario();
          cargarUsuarios();
        }
      } else {
        if (!contrasena.trim()) {
          Swal.fire({
            icon: "error",
            title: "Contraseña No Valida",
            text: "El campo contraseña no puede ser campo vacio",
            confirmButtonColor: "#EF4444",
          });
          return;
        }

        const res = await axios.post(
          "http://localhost:5000/api/usuario",
          {
            nombre,
            segundonombre,
            apellido,
            segundoapellido,
            correo_electronico,
            telefono,
            fecha_nacimiento,
            contrasena,
            id_rol_usuario,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.status === 201) {
          Swal.fire({
            icon: "success",
            title: "Usuario Creado Exitosamente",
            text: "El usuario registrado ha sido creado exitosamente",
            confirmButtonColor: "#0891B2",
          });
          limpiarFormulario();
          cargarUsuarios();
        }
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al guardar el usuario",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }

  function seleccionarUsuario(item: Usuario) {
    setIdEditando(item.id_usuario);
    setNombre(item.persona?.nombre || "");
    setSegundoNombre(item.persona?.segundo_nombre || "");
    setApellido(item.persona?.apellido || "");
    setSegundoApellido(item.persona?.segundo_apellido || "");
    setCorreoElectronico(item.persona?.correo_electronico || "");
    setTelefono(item.persona?.telefono || "");
    setFechaNacimiento(
      item.persona?.fecha_nacimiento
        ? item.persona.fecha_nacimiento.split("T")[0]
        : "",
    );
    setContrasena("");
    setIdRolUsuario(item.id_rol_usuario || 3);
  }

  async function eliminarUsuario(id: number) {
    const confirmar = await Swal.fire({
      icon: "warning",
      title: "¿Desea desactivar el usuario?",
      text: "Esta accion desactivara la cuenta seleccionada",
      showCancelButton: true,
      confirmButtonText: "Si,desactivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
    });
    if (!confirmar.isConfirmed) return;

    try {
      const res = await axios.delete(
        `http://localhost:5000/api/usuario/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Usuario Desactivado",
          text: "El usuario ha sido desactivado exitosamente",
          confirmButtonColor: "#0891B2",
        });
        cargarUsuarios();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al desactivar el usuario",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-cyan-500 selection:text-white">
      <div className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 shadow-sm ring-1 ring-cyan-400/30">
              <span className="bandera-hn-texto text-sm font-extrabold">
                504
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  Honduras<span className="text-cyan-600">504</span>Pass
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 ring-1 ring-cyan-600/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-500"></span>
                  Panel Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Red Nacional de Transporte • Control de accesos y roles
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/inicio"
              id="volverInicioLink"
              className="shadow-xs inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50/50 hover:text-cyan-700 sm:text-sm"
            >
              <svg
                className="h-4 w-4 text-cyan-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Volver a Inicio
            </Link>

            <button
              type="button"
              id="cerrarSesionBtn"
              onClick={cerrarSesion}
              className="shadow-xs inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] sm:text-sm"
            >
              <svg
                className="h-4 w-4 text-cyan-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Panel de Usuarios
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Registra nuevos usuarios, actualiza perfiles o administra los
              roles operativos de la red.
            </p>
          </div>
        </div>

        <section
          aria-labelledby="tituloFormulario"
          className="mb-7 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/70">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
              </span>
              <div>
                <h2
                  id="tituloFormulario"
                  className="text-base font-bold text-slate-900 sm:text-lg"
                >
                  {idEditando != null
                    ? "Editar Usuario"
                    : "Registrar Nuevo Usuario"}{" "}
                </h2>
                <p id="subtituloFormulario" className="text-xs text-slate-500">
                  Completa los campos para crear una cuenta en el sistema.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2
              id="tituloFormulario"
              className="mb-4 text-base font-bold text-slate-900 sm:text-lg"
            >
              {idEditando != null ? "Editar Usuario" : "Nuevo Usuario:"}
            </h2>

            <form>
              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col">
                  <label className="mb-1.5 text-xs font-semibold text-slate-700">
                    Nombre <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    placeholder="Ej. Cristhian"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />

                  <label className="my-4 mb-1.5 text-xs font-semibold text-slate-700">
                    Segundo Nombre <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="segundo_nombre"
                    name="segundo_nombre"
                    placeholder="Ej. Mauricio"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    value={segundonombre}
                    onChange={(e) => setSegundoNombre(e.target.value)}
                  />
                </div>

                <div className="flex flex-col">
                  <label className="mb-1.5 text-xs font-semibold text-slate-700">
                    Apellido <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="apellido"
                    name="apellido"
                    placeholder="Ej. Castañeda"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                  />
                  <label className="my-4 mb-1.5 text-xs font-semibold text-slate-700">
                    Segundo Apellido <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="segundo_apellido"
                    name="segundo_apellido"
                    placeholder="Ej. Bean"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    value={segundoapellido}
                    onChange={(e) => setSegundoApellido(e.target.value)}
                  />
                </div>

                <div className="flex flex-col">
                  <label className="mb-1.5 text-xs font-semibold text-slate-700">
                    Correo electrónico <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="email"
                    id="correo_electronico"
                    name="correo_electronico"
                    placeholder="correo@ejemplo.com"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    value={correo_electronico}
                    onChange={(e) => setCorreoElectronico(e.target.value)}
                  />
                  <label className="my-4 mb-1.5 text-xs font-semibold text-slate-700">
                    Teléfono <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="telefono"
                    name="telefono"
                    placeholder="Ej. +504 9958-5621"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                </div>

                <div className="flex flex-col">
                  <label className="mb-1.5 text-xs font-semibold text-slate-700">
                    Fecha de nacimiento <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="date"
                    id="fecha_nacimiento"
                    name="fecha_nacimiento"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    value={fecha_nacimiento}
                    onChange={(e) => setFechaNacimiento(e.target.value)}
                  />
                </div>

                <div className="flex flex-col">
                  <label className="mb-1.5 text-xs font-semibold text-slate-700">
                    Rol de usuario <span className="text-cyan-600">*</span>
                  </label>
                  <select
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    id="id_rol_usuario"
                    name="id_rol_usuario"
                    value={id_rol_usuario}
                    onChange={(e) => setIdRolUsuario(Number(e.target.value))}
                  >
                    {roles.length > 0 ? (
                      roles.map((rol: RolUsuario) => (
                        <option
                          key={rol.id_rol_usuario}
                          value={rol.id_rol_usuario}
                        >
                          {rol.nombre_rol}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value={1}>ADMINISTRADOR</option>
                        <option value={2}>OPERADOR DE RUTA 1</option>
                        <option value={3}>USUARIO</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="flex flex-col sm:col-span-2">
                  <label
                    id="labelContrasena"
                    className="mb-1.5 text-xs font-semibold text-slate-700"
                  >
                    Contraseña <span className="text-cyan-600">*</span>
                  </label>
                  <input
                    type="password"
                    id="contrasena"
                    name="contrasena"
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    placeholder={
                      idEditando != null
                        ? "Nueva contrasena (Opcional)"
                        : "Contrasena"
                    }
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                  />
                </div>
              </div>

              {/* Botones guardar */}

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  id="guardarBtn"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 hover:shadow active:scale-[0.99]"
                  onClick={guardarUsuario}
                >
                  {idEditando != null ? "Actualizar" : "Guardar"}
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </button>

                {idEditando != null && (
                  <button
                    type="button"
                    id="cancelarBtn"
                    className="hidden cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    onClick={limpiarFormulario}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        <section
          aria-label="Listado de usuarios"
          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Directorio de Usuarios
              </h3>
              <p className="text-xs text-slate-500">
                Busca por nombre, correo o teléfono y filtra por rol.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5 sm:pl-6">ID</th>
                  <th className="px-4 py-3.5">Nombre Completo</th>
                  <th className="px-4 py-3.5">Correo</th>
                  <th className="px-4 py-3.5">Teléfono</th>
                  <th className="px-4 py-3.5">Rol</th>
                  <th className="px-4 py-3.5 text-right sm:pr-6">Acciones</th>
                </tr>
              </thead>
              <tbody
                id="usuariosTbody"
                className="divide-y divide-slate-100 text-slate-700"
              >
                {usuarios.map((u: Usuario) => (
                  <tr
                    key={u.id_usuario}
                    className="border-b border-blue-400 last:border-b-0"
                  >
                    <td className="border-r border-blue-400 p-3">
                      {u.id_usuario}
                    </td>
                    <td className="border-r border-blue-400 p-3">
                      {u.persona?.nombre} {u.persona?.apellido}
                    </td>
                    <td className="border-r border-blue-400 p-3">
                      {u.persona?.correo_electronico}
                    </td>
                    <td className="border-r border-blue-400 p-3">
                      {u.persona?.telefono}
                    </td>
                    <td className="border-r border-blue-400 p-3">
                      {u.rol?.nombre_rol || u.id_rol_usuario}
                    </td>
                    <td className="flex justify-between gap-2 p-3">
                      <button
                        type="button"
                        onClick={() => seleccionarUsuario(u)}
                        className="rounded-lg border border-black bg-white px-2 py-1 text-xs text-black"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarUsuario(u.id_usuario)}
                        className="rounded-lg border border-black bg-black px-2 py-1 text-xs text-white"
                      >
                        Desactivar
                      </button>
                    </td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-4 text-center text-neutral-600"
                    >
                      No hay usuarios registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
