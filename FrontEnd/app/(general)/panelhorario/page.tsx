/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useAuthContext } from "@/providers/AuthProvider";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

import { Horario } from "../../Modelos/Horario";
import { Ruta } from "../../Modelos/Ruta";
import { Destino } from "../../Modelos/Destino";
import { Turno } from "@/app/Modelos/Turno";

export default function HorariosPage() {
  const { usuarioSesion, cerrarSesion, token } = useAuthContext();
  const router = useRouter();

  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [destinos, setDestinos] = useState<Destino[]>([]);
  const [turnos, setTurnos] = useState<Turno[]>([]);

  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [precio, setPrecio] = useState<string>("");
  const [fecha_laboral, setFechaLaboral] = useState<string>("");
  const [id_ruta, setIdRuta] = useState<number>(0);
  const [id_destino, setIdDestino] = useState<number>(0);
  const [id_turno, setIdTurno] = useState<number>(0);

  // Obtener horarios
  async function cargarHorarios() {
    try {
      const res = await axios.get("http://localhost:5000/api/horario", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setHorarios(res.data);
    } catch (error) {
      console.error(error);
      alert("Ocurrio un error al cargar los horarios");
    }
  }

  // Obtener rutas activas
  async function cargarRutas() {
    try {
      const res = await axios.get("http://localhost:5000/api/ruta", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const rutasActivas = res.data.filter(
        (ruta: Ruta) => ruta.ruta_activa === true,
      );

      setRutas(rutasActivas);
    } catch (error) {
      console.error(error);
    }
  }

  // Obtener turnos
  async function cargarTurnos() {
    try {
      const res = await axios.get("http://localhost:5000/api/turno", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTurnos(res.data);
    } catch (error) {
      console.error(error);
    }
  }

  // Obtener destinos
  async function cargarDestinos() {
    try {
      const res = await axios.get("http://localhost:5000/api/destino", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDestinos(res.data);
    } catch (error) {
      console.error(error);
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

    cargarHorarios();
    cargarRutas();
    cargarDestinos();
    cargarTurnos();
  }, [usuarioSesion, router, token]);

  if (!usuarioSesion || usuarioSesion.id_rol_usuario !== 1) {
    return null;
  }

  // Limpiar formulario
  function limpiarFormulario() {
    setIdEditando(null);
    setPrecio("");
    setFechaLaboral("");
    setIdRuta(0);
    setIdDestino(0);
    setIdTurno(0);
  }

  // Crear o actualizar horario
  async function guardarHorario() {
    try {
      if (
        precio.trim() === "" ||
        fecha_laboral === "" ||
        id_ruta === 0 ||
        id_destino === 0 ||
        id_turno === 0
      ) {
        alert("Complete todos los campos obligatorios");
        return;
      }

      if (!Number.isFinite(Number(precio)) || Number(precio) <= 0) {
        alert("El precio debe ser mayor que cero");
        return;
      }

      const datosHorario = {
        precio: precio,
        fecha_laboral,
        id_ruta,
        id_destino,
        id_turno,
      };

      if (idEditando !== null) {
        const res = await axios.put(
          `http://localhost:5000/api/horario/${idEditando}`,
          datosHorario,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.status === 200) {
          alert("Horario actualizado correctamente");
          limpiarFormulario();
          cargarHorarios();
        }
      } else {
        const res = await axios.post(
          "http://localhost:5000/api/horario",
          datosHorario,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.status === 201) {
          alert("Horario creado correctamente");
          limpiarFormulario();
          cargarHorarios();
        }
      }
    } catch (error) {
      console.error(error);

      if (axios.isAxiosError(error)) {
        alert(
          error.response?.data?.mensaje ||
            "Ocurrio un error al guardar el horario",
        );
      } else {
        alert("Ocurrio un error al guardar el horario");
      }
    }
  }

  // Seleccionar horario para editar
  function seleccionarHorario(item: Horario) {
    setIdEditando(item.id_horario);
    setPrecio(String(item.precio));
    setFechaLaboral(item.fecha_laboral);
    setIdRuta(item.id_ruta);
    setIdDestino(item.id_destino);
    setIdTurno(item.id_turno);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Cancelar horario
  async function cancelarHorario(id: number) {
    const confirmar = confirm("¿Desea cancelar este horario?");

    if (!confirmar) return;

    try {
      const res = await axios.delete(
        `http://localhost:5000/api/horario/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === 200) {
        alert("Horario cancelado correctamente");
        limpiarFormulario();
        cargarHorarios();
      }
    } catch (error) {
      console.error(error);

      if (axios.isAxiosError(error)) {
        alert(
          error.response?.data?.mensaje ||
            "Ocurrio un error al cancelar el horario",
        );
      } else {
        alert("Ocurrio un error al cancelar el horario");
      }
    }
  }

  // Badges de los estados
  function badgeEstado(estado: number) {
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

  const fieldClass =
    "shadow-xs w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-sky-500 selection:text-white">
      {/* BARRA SUPERIOR */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-600">
              Panel de Administración · Honduras504Pass
            </span>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Gestión de Horarios
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/panelAdmin"
              className="shadow-xs inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50/50 hover:text-sky-700 sm:text-sm"
            >
              <svg
                className="h-4 w-4 text-sky-600"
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
              className="shadow-xs inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] sm:text-sm"
            >
              <svg
                className="h-4 w-4 text-sky-400"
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

      <main className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
        {/* TARJETA DE FORMULARIO */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                {idEditando !== null
                  ? `Editando Horario #${idEditando}`
                  : "Registrar Nuevo Horario"}
              </h2>
              <p className="text-xs text-slate-500">
                Completa los datos de tarifa, fecha, ruta, turno y destino del
                servicio.
              </p>
            </div>

            {idEditando === null ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/25">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Estado inicial: PENDIENTE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                Modo edición activo
              </span>
            )}
          </div>

          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* PRECIO */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Precio (L) <span className="text-sky-600">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-400">
                    L
                  </span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    className={`${fieldClass} pl-8`}
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                  />
                </div>
              </div>

              {/* FECHA LABORAL */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Fecha laboral <span className="text-sky-600">*</span>
                </label>
                <input
                  type="date"
                  className={fieldClass}
                  value={fecha_laboral}
                  onChange={(e) => setFechaLaboral(e.target.value)}
                />
              </div>

              {/* RUTAS */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ruta activa <span className="text-sky-600">*</span>
                </label>
                <select
                  className={fieldClass}
                  value={id_ruta}
                  onChange={(e) => setIdRuta(Number(e.target.value))}
                >
                  <option value={0}>Seleccione una ruta</option>
                  {rutas.map((ruta) => (
                    <option key={ruta.id_ruta} value={ruta.id_ruta}>
                      {ruta.nombre_ruta}
                    </option>
                  ))}
                </select>
              </div>

              {/* TURNOS */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Turno <span className="text-sky-600">*</span>
                </label>
                <select
                  className={fieldClass}
                  value={id_turno}
                  onChange={(e) => setIdTurno(Number(e.target.value))}
                >
                  <option value={0}>Seleccione un turno</option>
                  {turnos.map((turno) => (
                    <option key={turno.id_turno} value={turno.id_turno}>
                      {turno.tipo_turno} ({turno.turno_entrada} -{" "}
                      {turno.turno_salida})
                    </option>
                  ))}
                </select>
              </div>

              {/* DESTINOS */}
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Destino (Partida - Llegada){" "}
                  <span className="text-sky-600">*</span>
                </label>
                <select
                  className={fieldClass}
                  value={id_destino}
                  onChange={(e) => setIdDestino(Number(e.target.value))}
                >
                  <option value={0}>Seleccione un destino</option>
                  {destinos.map((destino) => (
                    <option key={destino.id_destino} value={destino.id_destino}>
                      {destino.punto_partida} → {destino.punto_llegada}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* BOTONES */}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={guardarHorario}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 hover:shadow focus:outline-none focus:ring-2 focus:ring-sky-500/40 active:scale-[0.99]"
              >
                {idEditando !== null ? "Actualizar Horario" : "Guardar Horario"}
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
                  onClick={limpiarFormulario}
                  className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </div>
        </section>

        {/* TABLA DE HORARIOS */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Horarios Registrados
              </h2>
              <p className="text-xs text-slate-500">
                Consulta rutas, turnos, destinos, tarifas y estado operativo.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
              Total de registros: {horarios.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-4 py-3.5">Ruta</th>
                  <th className="px-4 py-3.5">Tipo de turno</th>
                  <th className="px-4 py-3.5">Entrada</th>
                  <th className="px-4 py-3.5">Salida</th>
                  <th className="px-4 py-3.5">Punto de partida</th>
                  <th className="px-4 py-3.5">Punto de llegada</th>
                  <th className="px-4 py-3.5">Fecha</th>
                  <th className="px-4 py-3.5">Precio</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-4 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
                {horarios.map((h) => (
                  <tr
                    key={h.id_horario}
                    className={`transition hover:bg-sky-50/30 ${
                      idEditando === h.id_horario ? "bg-sky-50/60" : ""
                    }`}
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-500">
                      #{h.id_horario}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                      {h.ruta?.nombre_ruta || h.id_ruta}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {h.turno?.tipo_turno || h.id_turno}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600">
                      {h.turno?.turno_entrada}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600">
                      {h.turno?.turno_salida}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {h.destino?.punto_partida}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {h.destino?.punto_llegada}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {h.fecha_laboral}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-900">
                      L {Number(h.precio).toFixed(2)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${badgeEstado(
                          h.id_estado_servicio,
                        )}`}
                      >
                        {h.estadoservicio?.nombre_estado_servicio ||
                          h.id_estado_servicio}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        {Number(h.id_estado_servicio) === 4 && (
                          <button
                            type="button"
                            onClick={() => seleccionarHorario(h)}
                            className="cursor-pointer rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
                          >
                            Editar
                          </button>
                        )}

                        {[1, 2, 4].includes(Number(h.id_estado_servicio)) && (
                          <button
                            type="button"
                            onClick={() => cancelarHorario(h.id_horario)}
                            className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            Cancelar
                          </button>
                        )}

                        {[3, 5].includes(Number(h.id_estado_servicio)) && (
                          <span className="text-xs italic text-slate-400">
                            Sin acciones
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {horarios.length === 0 && (
                  <tr>
                    <td
                      colSpan={11}
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      No hay horarios registrados todavía. Usa el formulario
                      superior para crear el primero.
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
