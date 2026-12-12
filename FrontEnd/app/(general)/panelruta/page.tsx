"use client";

import { useAuthContext } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { Ruta } from "../../Modelos/Ruta";
import React, { useEffect, useState } from "react";

import axios from "axios";
import Link from "next/link";
import Swal from "sweetalert2";

export default function RutasPage() {
  const { usuarioSesion, cerrarSesion, token } = useAuthContext();
  const router = useRouter();

  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [nombre_ruta, setNombreRuta] = useState<string>("");

  async function cargarRutas() {
    try {
      const res = await axios.get("http://localhost:5000/api/ruta", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(res.status);
      console.log(res.data);

      setRutas(res.data);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al cargar las rutas",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }

  useEffect(() => {
    if (!usuarioSesion || !token) {
      router.push("/");
      return;
    }

    cargarRutas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuarioSesion, router, token]);

  if (!usuarioSesion || usuarioSesion.id_rol_usuario !== 1) {
    return null;
  }

  function limpiarFormulario() {
    setIdEditando(null);
    setNombreRuta("");
  }

  async function guardarRuta() {
    try {
      if (nombre_ruta.trim() === "") {
        Swal.fire({
          icon: "warning",
          title: "Campos vacios",
          text: "El campo no puede ser vacio",
          confirmButtonColor: "#EF4444",
        });
        return;
      }

      if (idEditando !== null) {
        const res = await axios.put(
          `http://localhost:5000/api/ruta/${idEditando}`,
          { nombre_ruta },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.status === 200 || res.status === 201) {
          Swal.fire({
            icon: "success",
            title: "Ruta Actualizada",
            text: "La ruta ha sido actualizada exitosamente",
            confirmButtonColor: "#0891B2",
          });
          limpiarFormulario();
          cargarRutas();
        }
      } else {
        const res = await axios.post(
          "http://localhost:5000/api/ruta",
          {
            nombre_ruta,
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
            title: "Ruta Creada",
            text: "La ruta ha sido creada exitosamente",
            confirmButtonColor: "#0891B2",
          });
          limpiarFormulario();
          cargarRutas();
        }
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        Swal.fire({
          icon: "error",
          title: "Error al guardar",
          text:
            error.response?.data?.mensaje ||
            "Ocurrio un error al guardar la ruta",
          confirmButtonColor: "#EF4444",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error al guardar",
          text: "Ocurrio un error al intentar guardar la ruta",
          confirmButtonColor: "#EF4444",
        });
        console.error(error);
      }
    }
  }

  function seleccionarRuta(item: Ruta) {
    setIdEditando(item.id_ruta);
    setNombreRuta(item.nombre_ruta);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function desactivarRuta(id: number) {
    const confirmar = await Swal.fire({
      icon: "warning",
      title: "¿Deseas desactivar la ruta?",
      text: "Esta accion desactivara la ruta seleccionada, sus horarios asociados que esten pendientes, retrasado o en curso seran cancelados.",
      showCancelButton: true,
      confirmButtonText: "Si, Confirmar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
    });
    if (!confirmar.isConfirmed) return;

    try {
      const res = await axios.delete(`http://localhost:5000/api/ruta/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Ruta Desactivada",
          text: `La ruta ha sido desactivada. Horarios cancelados: ${res.data.horarios_cancelados}`,
          confirmButtonColor: "#0891B2",
        });
        limpiarFormulario();
        cargarRutas();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Ocurrió un Error",
        text: "Ocurrió un error al desactivar la ruta",
        confirmButtonColor: "#EF4444",
      });
      console.error(error);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-cyan-500 selection:text-white">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 shadow-sm ring-1 ring-cyan-400/30">
              <span className="bandera-hn-texto text-sm font-extrabold">
                504
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  Honduras<span className="text-cyan-600">504</span>Pass
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Red Nacional de Transporte • Administración de corredores y
                rutas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/panelAdmin"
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
              onClick={cerrarSesion}
              id="cerrarSesionBtn"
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
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-block rounded-lg bg-cyan-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-700">
              Operaciones de Transporte 🇭🇳
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Gestión de Rutas
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Registra nuevos corredores urbanos, actualiza nombres de ruta o
              desactiva recorridos operativos.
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
                    d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                  />
                </svg>
              </span>
              <div>
                <h2
                  id="tituloFormulario"
                  className="text-base font-bold text-slate-900 sm:text-lg"
                >
                  {idEditando !== null ? "Editar Ruta" : "Registrar Nueva Ruta"}
                </h2>
                <p id="subtituloFormulario" className="text-xs text-slate-500">
                  {idEditando !== null
                    ? `Modificando el corredor #${idEditando}.`
                    : "Define el nombre oficial del recorrido para habilitar horarios y unidades."}
                </p>
              </div>
            </div>

            {idEditando !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700 ring-1 ring-cyan-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500"></span>
                Editando #{idEditando}
              </span>
            )}
          </div>

          <form>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="flex flex-col md:col-span-8 lg:col-span-7">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Nombre de la ruta <span className="text-cyan-600">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {nombre_ruta.length}/100
                  </span>
                </div>
                <input
                  type="text"
                  id="nombre_ruta"
                  name="nombre_ruta"
                  placeholder="Ej. Ruta 1 - Centro / Universidad"
                  className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                  value={nombre_ruta}
                  maxLength={100}
                  onChange={(e) => setNombreRuta(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-end gap-3 md:col-span-4 lg:col-span-5">
                <button
                  type="button"
                  id="guardarBtn"
                  onClick={guardarRuta}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 hover:shadow active:scale-[0.99]"
                >
                  {idEditando !== null ? "Actualizar" : "Guardar"}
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

                {idEditando !== null && (
                  <button
                    type="button"
                    id="cancelarBtn"
                    onClick={limpiarFormulario}
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          </form>
        </section>

        <section
          aria-label="Listado de rutas"
          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Directorio de Rutas
              </h3>
              <p className="text-xs text-slate-500">
                Filtra por nombre o estado operativo de cada ruta.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
              Total: {rutas.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5 sm:pl-6">ID</th>
                  <th className="px-4 py-3.5">Nombre de Ruta</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-4 py-3.5 text-right sm:pr-6">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {rutas.map((r) => (
                  <tr
                    key={r.id_ruta}
                    className={`transition hover:bg-cyan-50/30 ${
                      idEditando === r.id_ruta ? "bg-cyan-50/60" : ""
                    }`}
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-500 sm:pl-6">
                      #{r.id_ruta}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                      {r.nombre_ruta}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={
                          r.ruta_activa
                            ? "inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20"
                            : "inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-600/20"
                        }
                      >
                        {r.ruta_activa ? "Activa" : "Inactiva"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right sm:pr-6">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => seleccionarRuta(r)}
                          className="cursor-pointer rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100"
                        >
                          Editar
                        </button>

                        {r.ruta_activa && (
                          <button
                            type="button"
                            onClick={() => desactivarRuta(r.id_ruta)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                          >
                            Desactivar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {rutas.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-10 text-center text-sm text-slate-500"
                    >
                      No hay rutas registradas
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
