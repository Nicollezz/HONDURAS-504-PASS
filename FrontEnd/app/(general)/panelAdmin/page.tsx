"use client";
import { useAuthContext } from "@/providers/AuthProvider";
import Link from "next/link";
import React from "react";

export default function InicioPage() {
  const { usuarioSesion, cerrarSesion } = useAuthContext();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-950 px-4 py-8 text-slate-900 antialiased selection:bg-cyan-500 selection:text-white">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className="bg-slate-900 px-6 py-6 text-white">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800 shadow-sm ring-1 ring-cyan-400/40">
              <span className="bandera-hn-texto text-base font-extrabold">
                504
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Honduras<span className="text-cyan-400">504</span>Pass
              </h1>
              <p className="mt-0.5 text-xs font-medium text-cyan-200/90">
                Sistema de Gestión de Transporte
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-7 rounded-2xl border border-slate-100 bg-slate-50/80 p-5 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/80">
              <svg
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
            </div>

            <h2 className="text-lg font-bold text-slate-900">Bienvenido</h2>

            <p className="mt-1 text-sm font-medium text-slate-600">
              {usuarioSesion?.nombre ||
                usuarioSesion?.correo_electronico ||
                "Usuario"}
            </p>

            {usuarioSesion?.nombre_rol && (
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-700 ring-1 ring-cyan-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500"></span>
                {usuarioSesion.nombre_rol}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/panelusuario"
              className="group flex items-center justify-between rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 active:scale-[0.99]"
            >
              <span>Panel de Usuarios</span>
              <svg
                className="h-4 w-4 text-cyan-100 transition-transform group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>

            <Link
              href="/panelruta"
              className="group flex items-center justify-between rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 active:scale-[0.99]"
            >
              <span>Panel de Rutas</span>
              <svg
                className="h-4 w-4 text-cyan-100 transition-transform group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>

            <Link
              href="/panelhorario"
              className="group flex items-center justify-between rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 active:scale-[0.99]"
            >
              <span>Panel de Horarios</span>
              <svg
                className="h-4 w-4 text-cyan-100 transition-transform group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>

            <Link
              href="/paneljornada"
              className="group flex items-center justify-between rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700 active:scale-[0.99]"
            >
              <span>Panel de Jornadas</span>
              <svg
                className="h-4 w-4 text-cyan-100 transition-transform group-hover:translate-x-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>

            <button
              type="button"
              onClick={cerrarSesion}
              className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99]"
            >
              <svg
                className="h-4 w-4 text-slate-500"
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
    </div>
  );
}
