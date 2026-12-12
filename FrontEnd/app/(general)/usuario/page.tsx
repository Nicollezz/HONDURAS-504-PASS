"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuthContext } from "@/providers/AuthProvider";
import { useContextUsuario } from "@/providers/ProviderUsuario";
import axios from "axios";
import GenerarQR from "@/components/GenerarQR";
import { nombreplanmodal } from "@/app/Modelos/planes";

import { plancompramodal, transaccionmodal } from "@/app/Modelos/Transaccion";

export default function Page() {
  const { usuarioSesion, cerrarSesion, token, authCargando } = useAuthContext();
  const { perfilUsuario, cargarPerfilUsuario } = useContextUsuario();
  const [mostrarQR, setmostrarQR] = useState(false);

  const [consultarPlanCompra, setconsultarPlanCompra] = useState<
    plancompramodal[]
  >([]);
  const [consultarPlan, setconsultarPlan] = useState<nombreplanmodal[]>([]);
  const [mostrarPlan, setmostrarPlan] = useState(false);

  const [consultarTransaccion, setconsultarTransaccion] = useState<
    transaccionmodal[]
  >([]);
  const [mostrarTransaccion, setmostrarTransaccion] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (authCargando) return;

    if (!usuarioSesion || !token) {
      router.push("/");
      return;
    }
    cargarPerfilUsuario();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    authCargando,
    usuarioSesion,
    perfilUsuario,
    token,
    cargarPerfilUsuario,
    router,
  ]);

  useEffect(() => {
    if (authCargando || !usuarioSesion?.id_usuario || !token) return;

    async function consultarPlanComprados() {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/plancompra/usuario/${usuarioSesion?.id_usuario}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setconsultarPlanCompra(res.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.log("Respuesta del backend:", error.response?.data);
        } else {
          console.error("Error inesperado:", error);
        }
      }
    }
    async function consultarPlanes() {
      try {
        const res = await axios.get(`http://localhost:5000/api/planes`);
        setconsultarPlan(res.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.log(error.response?.data);
          console.log(error.response?.status);
        } else {
          console.log("Error desconocido", error);
        }
      }
    }

    async function consultarTransacciones() {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/transacciones/usuario`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        setconsultarTransaccion(res.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.log(error.response?.data);
          console.log(error.response?.status);
        } else {
          console.log("Error desconocido", error);
        }
      }
    }

    consultarTransacciones();
    consultarPlanes();
    consultarPlanComprados();
  }, [authCargando, usuarioSesion?.id_usuario, token]);

  const time = perfilUsuario?.persona?.fecha_registro;

  const fechaFormateada = (fechaIso: string | number | Date | undefined) => {
    if (!fechaIso) return "Sin fecha";

    const fechaactiva = new Date(fechaIso);

    return fechaactiva.toLocaleString("es-HN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-cyan-500 selection:text-white">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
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
                Red Nacional de Transporte • Perfil de Usuario
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              id="btnMiPerfil"
              className="shadow-xs inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50/50 hover:text-cyan-700 sm:text-sm"
            >
              <svg
                className="h-4 w-4 text-cyan-600 sm:h-5 sm:w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <span>Mi Perfil</span>
            </button>

            <button
              type="button"
              id="btnCerrarSesion"
              onClick={cerrarSesion}
              className="shadow-xs inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] sm:text-sm"
            >
              <svg
                className="h-4 w-4 text-cyan-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Bienvenido a Honduras504Pass
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Panel de control del pasajero • Red Metropolitana San Pedro Sula
              🇭🇳
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-cyan-50 px-3.5 py-1.5 text-xs font-semibold text-cyan-700 ring-1 ring-cyan-600/20 sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-cyan-500"></span>
            Pase Digital Verificado
          </div>
        </section>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          <section className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-cyan-600 via-cyan-700 to-slate-900 p-6 text-white shadow-sm lg:col-span-5">
            {consultarPlanCompra.map((plan) => (
              <div key={plan.id_plan_compra}>
                <div className="mb-5 flex items-center justify-between border-b border-white/20 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                      <svg
                        className="h-4 w-4 text-cyan-100"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                        />
                      </svg>
                    </span>
                    <h2 className="text-lg font-bold">Saldo Actual</h2>
                  </div>
                  <span
                    id="badgeEstadoSaldo"
                    className="rounded-full border border-cyan-200/40 bg-white/15 px-3 py-1 text-xs font-semibold text-cyan-50"
                  >
                    Saldo Activo
                  </span>
                </div>

                <div className="backdrop-blur-xs mb-5 rounded-xl border border-white/20 bg-white/10 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-cyan-100">
                      Balance disponible (HNL)
                    </span>
                    <button
                      type="button"
                      id="btnRefrescarSaldo"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/25 active:scale-95"
                    >
                      <svg
                        id="iconoRefresh"
                        className="h-3.5 w-3.5 transition-transform duration-300"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                      Actualizar
                    </button>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <p
                      id="textoSaldoActual"
                      className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
                    >
                      L {plan.precio_pagado}
                    </p>
                    <button
                      type="button"
                      id="btnAbrirRecarga"
                      className="cursor-pointer rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-cyan-800 shadow-sm transition hover:bg-cyan-50 active:scale-95"
                    >
                      + Recargar Saldo
                    </button>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <div>
                      <label className="mb-1 block text-xs uppercase tracking-wider text-cyan-100">
                        Plan Activo
                      </label>
                      <div>
                        {plan.estadoplan?.nombre_estado_plan === "Activo"
                          ? "Activo"
                          : "No activo"}
                      </div>
                      <div
                        id="campoPlanActivo"
                        className="rounded-xl border border-dashed border-white/30 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white"
                      >
                        {plan.nombreplan?.nombre_plan ?? "Sin informacion"}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="mb-1 block text-xs uppercase tracking-wider text-cyan-100">
                          Días del Plan
                        </label>
                        <div
                          id="campoDiasPlan"
                          className="rounded-xl border border-dashed border-white/30 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white"
                        >
                          {plan.nombreplan?.dias_plan ?? "Sin informacion"}
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs uppercase tracking-wider text-cyan-100">
                          Fecha de Expiración
                        </label>
                        <div
                          id="campoExpiracionPlan"
                          className="rounded-xl border border-dashed border-white/30 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white"
                        >
                          {plan.fecha_expiracion
                            ? fechaFormateada(plan.fecha_expiracion)
                            : "Sin informacion para mostrar"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3.5 text-xs text-cyan-100">
              <span>Tarifa estándar por viaje:</span>
              <span className="font-bold text-white">L 25.00 / dia</span>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Información Personal
                </h2>
                <p className="text-xs text-slate-500">
                  Datos sincronizados desde tu cuenta Honduras504Pass
                </p>
              </div>
              <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700 ring-1 ring-cyan-600/20">
                {perfilUsuario?.estado_cuenta}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nombre
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  {perfilUsuario?.persona?.nombre}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Segundo Nombre
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  {perfilUsuario?.persona?.segundo_nombre || "N/A"}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Apellido
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  {perfilUsuario?.persona?.apellido}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Segundo Apellido
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  {perfilUsuario?.persona?.segundo_apellido || "N/A"}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Correo Electrónico
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  {perfilUsuario?.persona?.correo_electronico}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Teléfono
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  {perfilUsuario?.persona?.telefono}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Fecha de Nacimiento
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  {perfilUsuario?.persona.fecha_nacimiento}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  ID Usuario
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 font-mono text-sm font-semibold text-cyan-700">
                  {perfilUsuario?.id_usuario}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Fecha de Registro
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 font-mono text-sm text-slate-800">
                  {fechaFormateada(time)}
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="flex flex-col gap-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Accesos Rápidos y Pase Digital
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Consulta tus movimientos, explora los planes disponibles o abre tu
              código QR para abordar
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              id="btnVerTransacciones"
              onClick={() => setmostrarTransaccion(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50/50 hover:text-cyan-700"
            >
              <svg
                className="h-5 w-5 text-cyan-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="M9 12h6M9 16h4" />
              </svg>
              <span>Ver Transacciones</span>
            </button>

            {mostrarTransaccion && (
              <div
                id="modalTransacciones"
                className="backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
                role="dialog"
                aria-modal="true"
              >
                <div className="modal-anim max-h-[90vh] w-full max-w-6xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600">
                        Movimientos de Cuenta
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">
                        Transacciones de compra
                      </h3>
                    </div>
                  </div>

                  <div className="mt-4 max-h-80 overflow-y-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="px-3 py-2.5">Id Transaccion</th>
                          <th className="px-3 py-2.5">Fecha Transaccion</th>
                          <th className="px-3 py-2.5">Fecha Expiracion</th>
                          <th className="px-3 py-2.5">Numero de referencia</th>
                          <th className="px-3 py-2.5">Monto Transaccion</th>
                          <th className="px-3 py-2.5">Nombre Metodo</th>
                          <th className="px-3 py-2.5">Estado Transaccion</th>
                          <th className="px-3 py-2.5">Dias Comprados</th>
                        </tr>
                      </thead>
                      <tbody
                        id="tbodyTransacciones"
                        className="divide-y divide-slate-100 text-slate-700"
                      >
                        {consultarTransaccion.map((t) => (
                          <tr
                            key={t.id_transaccion}
                            className="transition hover:bg-cyan-50/30"
                          >
                            <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-slate-700">
                              {t.id_transaccion}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                              {fechaFormateada(t.fecha_transaccion)}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                              {fechaFormateada(t.plancompra?.fecha_expiracion)}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-slate-700">
                              {t.numero_referencia}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">
                              L {t.monto_transaccion}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                              {t.metodopago?.nombre_metodo_pago}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3">
                              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                                {t.estadotransaccion?.nombre_estado_transaccion}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                              {t.plancompra?.dias_comprados}
                            </td>
                          </tr>
                        ))}

                        {consultarTransaccion.length === 0 && (
                          <tr>
                            <td
                              colSpan={8}
                              className="p-8 text-center text-slate-500"
                            >
                              <div className="flex flex-col items-center justify-center">
                                <h3 className="text-center font-semibold text-slate-600">
                                  Aun no tienes transacciones realizadas
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                  Cuando realices una compra de plan se
                                  mostraran los detalles en esta pantalla.
                                </p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      data-close-modal="modalTransacciones"
                      onClick={() => setmostrarTransaccion(false)}
                      className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              id="btnVerPlanes"
              onClick={() => setmostrarPlan(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50/50 hover:text-cyan-700"
            >
              <svg
                className="h-5 w-5 text-cyan-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              <span>Ver Planes</span>
            </button>

            {mostrarPlan && (
              <div className="backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
                <div className="relative max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
                  <div className="flex items-start justify-between border-b border-slate-100 pb-3.5">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600">
                        Suscripciones Honduras504Pass
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">
                        Planes de Transporte Urbano
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setmostrarPlan(false)}
                      data-close-modal="modalPlanes"
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {consultarPlan.map((p) => (
                      <div
                        key={p.id_nombre_plan}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 transition hover:border-cyan-300 hover:bg-white"
                      >
                        <div>
                          <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 ring-1 ring-cyan-600/20">
                            {p.dias_plan} Días
                          </span>
                          <h4 className="mt-2 text-base font-bold text-slate-900">
                            {p.nombre_plan}
                          </h4>
                          <p className="mt-1.5 text-lg font-extrabold text-cyan-600">
                            L {p.precio_plan}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-500">
                            Tus viajes mas cerca de ti.
                          </p>
                        </div>
                        <button
                          type="button"
                          className="mt-4 w-full cursor-pointer rounded-xl border border-cyan-600 bg-white px-3 py-2 text-xs font-bold text-cyan-700 transition hover:bg-cyan-50 sm:text-sm"
                        >
                          Seleccionar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              id="btnAbrirQR"
              aria-label="Código QR"
              title="Generar Pase Digital QR"
              onClick={() => setmostrarQR(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 active:scale-95"
            >
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2" />
              </svg>
              <span>Pase QR</span>
            </button>
            {mostrarQR && (
              <div className="backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
                <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => setmostrarQR(false)}
                    className="absolute right-4 top-4 cursor-pointer rounded-xl bg-red-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-600"
                  >
                    ✕
                  </button>
                  <GenerarQR />
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <div
        className="backdrop-blur-xs fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/60 p-4"
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-anim w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600">
                Billetera Honduras504Pass
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                Recargar Saldo (HNL)
              </h3>
            </div>
            <button
              type="button"
              data-close-modal="modalRecarga"
              className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              ✕
            </button>
          </div>

          <div className="mt-4">
            <p className="text-xs text-slate-500">
              Selecciona un monto rápido o escribe la cantidad:
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              <button
                type="button"
                data-monto-rapido="50"
                className="btn-monto cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-bold text-slate-700 transition hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-800"
              >
                + L 50
              </button>
              <button
                type="button"
                data-monto-rapido="100"
                className="btn-monto cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-bold text-slate-700 transition hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-800"
              >
                + L 100
              </button>
              <button
                type="button"
                data-monto-rapido="200"
                className="btn-monto cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-bold text-slate-700 transition hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-800"
              >
                + L 200
              </button>
              <button
                type="button"
                data-monto-rapido="500"
                className="btn-monto cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-bold text-slate-700 transition hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-800"
              >
                + L 500
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
