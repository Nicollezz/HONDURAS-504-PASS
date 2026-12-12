/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useAuthContext } from "@/providers/AuthProvider";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

import { Jornada } from "../../Modelos/Jornada";
import { Horario } from "../../Modelos/Horario";
import { UnidadRuta } from "../../Modelos/UnidadRuta";

export default function JornadasPage() {
  const { usuarioSesion, cerrarSesion, token } = useAuthContext();
  const router = useRouter();

  const [jornadas, setJornadas] = useState<Jornada[]>([]);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [unidadesRuta, setUnidadesRuta] = useState<UnidadRuta[]>([]);

  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [id_horario, setIdHorario] = useState<number>(0);
  const [id_unidad_transporte, setIdUnidadTransporte] = useState<number>(0);

  // Obtener jornadas
  async function cargarJornadas() {
    try {
      const res = await axios.get("http://localhost:5000/api/jornada", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setJornadas(res.data);
    } catch (error) {
      console.error(error);
      alert("Ocurrio un error al cargar las jornadas");
    }
  }

  // Obtener horarios pendientes de rutas activas
  async function cargarHorarios() {
    try {
      const res = await axios.get("http://localhost:5000/api/horario", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const horariosDisponibles = res.data.filter(
        (h: Horario) =>
          h.id_estado_servicio === 4 && h.ruta?.ruta_activa === true,
      );

      setHorarios(horariosDisponibles);
    } catch (error) {
      console.error(error);
      alert("Ocurrio un error al cargar los horarios");
    }
  }

  // Obtener unidades asignadas a las rutas
  async function cargarUnidadesRuta() {
    try {
      const res = await axios.get("http://localhost:5000/api/unidadruta", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUnidadesRuta(res.data);
    } catch (error) {
      console.error(error);
      alert("Ocurrio un error al cargar las unidades");
    }
  }

  // Validar acceso del administrador
  useEffect(() => {
    if (!usuarioSesion) {
      router.push("/");
      return;
    }

    if (usuarioSesion.id_rol_usuario !== 1) {
      alert("Acceso denegado: solo administradores");
      router.push("/inicio");
      return;
    }

    if (!token) return;

    cargarJornadas();
    cargarHorarios();
    cargarUnidadesRuta();
  }, [usuarioSesion, router, token]);

  if (!usuarioSesion || usuarioSesion.id_rol_usuario !== 1) {
    return null;
  }

  // Buscar el horario seleccionado
  const horarioSeleccionado = horarios.find((h) => h.id_horario === id_horario);

  // Filtrar unidades correspondientes a la ruta
  const unidadesDisponibles = unidadesRuta.filter(
    (u) => u.id_ruta === horarioSeleccionado?.id_ruta,
  );

  // Limpiar formulario
  function limpiarFormulario() {
    setIdEditando(null);
    setIdHorario(0);
    setIdUnidadTransporte(0);
  }

  // Cambiar horario seleccionado
  function cambiarHorario(id: number) {
    setIdHorario(id);
    setIdUnidadTransporte(0);
  }

  // Crear o actualizar jornada
  async function guardarJornada() {
    try {
      if (id_horario === 0 || id_unidad_transporte === 0) {
        alert("Complete todos los campos obligatorios");
        return;
      }

      const datosJornada = {
        id_horario,
        id_unidad_transporte,
      };

      if (idEditando !== null) {
        const res = await axios.put(
          `http://localhost:5000/api/jornada/${idEditando}`,
          datosJornada,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.status === 200) {
          alert("Jornada actualizada correctamente");
          limpiarFormulario();
          cargarJornadas();
        }
      } else {
        const res = await axios.post(
          "http://localhost:5000/api/jornada",
          datosJornada,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.status === 201) {
          alert("Jornada creada correctamente");
          limpiarFormulario();
          cargarJornadas();
        }
      }
    } catch (error) {
      console.error(error);

      if (axios.isAxiosError(error)) {
        alert(
          error.response?.data?.mensaje ||
            "Ocurrio un error al guardar la jornada",
        );
      } else {
        alert("Ocurrio un error al guardar la jornada");
      }
    }
  }

  // Seleccionar jornada para editar
  function seleccionarJornada(item: Jornada) {
    setIdEditando(item.id_jornada);
    setIdHorario(item.id_horario);
    setIdUnidadTransporte(item.id_unidad_transporte);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Eliminar jornada
  async function eliminarJornada(id: number) {
    const confirmar = confirm(
      "Desea eliminar esta jornada? Esta accion no se puede deshacer.",
    );

    if (!confirmar) return;

    try {
      const res = await axios.delete(
        `http://localhost:5000/api/jornada/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === 200) {
        alert("Jornada eliminada correctamente");
        limpiarFormulario();
        cargarJornadas();
      }
    } catch (error) {
      console.error(error);

      if (axios.isAxiosError(error)) {
        alert(
          error.response?.data?.mensaje ||
            "Ocurrio un error al eliminar la jornada",
        );
      } else {
        alert("Ocurrio un error al eliminar la jornada");
      }
    }
  }

  // Badges de los estados
  function badgeEstado(estado?: number) {
    switch (Number(estado)) {
      case 1:
        return "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20";
      case 2:
        return "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20";
      case 3:
        return "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20";
      case 4:
        return "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25";
      case 5:
        return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20";
      default:
        return "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20";
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* BARRA SUPERIOR */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-600">
              Panel de Administración · Honduras504Pass
            </span>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Gestión de Jornadas
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/panelAdmin"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              ← Volver a Inicio
            </Link>

            <button
              type="button"
              onClick={cerrarSesion}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        {/* TARJETA DE FORMULARIO */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {idEditando !== null
                  ? `Editando Jornada #${idEditando}`
                  : "Registrar Nueva Jornada"}
              </h2>
              <p className="text-xs text-slate-500">
                Selecciona un horario disponible y asígnale una unidad de
                transporte activa.
              </p>
            </div>

            {idEditando === null ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                Asignación de unidad
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/25">
                Modo edición activo
              </span>
            )}
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* HORARIO */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Horario <span className="text-red-500">*</span>
                </label>
                <select
                  className="shadow-xs w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                  value={id_horario}
                  disabled={idEditando !== null}
                  onChange={(e) => cambiarHorario(Number(e.target.value))}
                >
                  <option value={0}>Seleccione un horario</option>
                  {horarios.map((h) => (
                    <option key={h.id_horario} value={h.id_horario}>
                      #{h.id_horario} - {h.ruta?.nombre_ruta} -{" "}
                      {h.fecha_laboral}
                    </option>
                  ))}
                </select>
              </div>

              {/* UNIDAD DE TRANSPORTE */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Unidad de transporte <span className="text-red-500">*</span>
                </label>
                <select
                  className="shadow-xs w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                  value={id_unidad_transporte}
                  disabled={!horarioSeleccionado}
                  onChange={(e) =>
                    setIdUnidadTransporte(Number(e.target.value))
                  }
                >
                  <option value={0}>Seleccione una unidad</option>
                  {unidadesDisponibles.map((u) => (
                    <option
                      key={u.id_unidad_transporte}
                      value={u.id_unidad_transporte}
                    >
                      {u.unidadtransporte?.placa} - Capacidad:{" "}
                      {u.unidadtransporte?.capacidad}
                    </option>
                  ))}
                </select>

                {id_horario !== 0 && unidadesDisponibles.length === 0 && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    No hay unidades asignadas a esta ruta
                  </p>
                )}
              </div>
            </div>

            {/* BOTONES */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={guardarJornada}
                className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                {idEditando !== null ? "Actualizar Jornada" : "Guardar Jornada"}
              </button>

              {idEditando !== null && (
                <button
                  type="button"
                  onClick={limpiarFormulario}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </div>
        </section>

        {/* TABLA DE JORNADAS */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Jornadas Registradas
              </h2>
              <p className="text-xs text-slate-500">
                Total de registros: {jornadas.length}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-4 py-3.5">Horario</th>
                  <th className="px-4 py-3.5">Ruta</th>
                  <th className="px-4 py-3.5">Placa</th>
                  <th className="px-4 py-3.5">Fecha</th>
                  <th className="px-4 py-3.5">Turno de Entrada</th>
                  <th className="px-4 py-3.5">Turno de Salida</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-4 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 bg-white">
                {jornadas.map((j) => (
                  <tr
                    key={j.id_jornada}
                    className={`transition hover:bg-slate-50/80 ${
                      idEditando === j.id_jornada ? "bg-sky-50/50" : ""
                    }`}
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-500">
                      #{j.id_jornada}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-slate-700">
                      #{j.id_horario}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                      {j.horario?.ruta?.nombre_ruta}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                        {j.unidadtransporte?.placa}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {j.horario?.fecha_laboral}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600">
                      {j.horario?.turno?.turno_entrada.slice(0, 5) ?? "N/A"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600">
                      {j.horario?.turno?.turno_salida.slice(0, 5) ?? "N/A"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${badgeEstado(
                          j.horario?.id_estado_servicio,
                        )}`}
                      >
                        {j.horario?.estadoservicio?.nombre_estado_servicio}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        {j.horario?.estadoservicio?.nombre_estado_servicio ===
                        "Pendiente" ? (
                          <>
                            {j.horario?.ruta?.ruta_activa && (
                              <button
                                type="button"
                                onClick={() => seleccionarJornada(j)}
                                className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
                              >
                                Editar
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => eliminarJornada(j.id_jornada)}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              Eliminar
                            </button>
                          </>
                        ) : (
                          <span className="text-xs italic text-slate-400">
                            Sin acciones
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {jornadas.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      No hay jornadas registradas todavía. Usa el formulario
                      superior para crear la primera.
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
