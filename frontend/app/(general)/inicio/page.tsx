"use client";
import { useAuthContext } from "@/providers/AuthProvider";
import Link from "next/link";
import React from "react";

export default function InicioPage() {
  const { usuarioSesion, cerrarSesion } = useAuthContext();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-cyan-600 via-cyan-700 to-black px-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="bg-cyan-700 p-6 text-white">
          <h1 className="text-3xl font-bold">Honduras504Pass</h1>

          <p className="mt-2 text-cyan-100">Sistema de Gestión de Transporte</p>
        </div>

        <div className="p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-cyan-100">
              <span className="text-3xl text-cyan-700">👤</span>
            </div>

            <h2 className="text-xl font-semibold text-gray-900">Bienvenido</h2>

            <p className="mt-2 text-gray-600">
              {usuarioSesion?.nombre ||
                usuarioSesion?.correo_electronico ||
                "Usuario"}
            </p>
            <p className="mt-1 text-xs uppercase tracking-wider text-cyan-700">
              {usuarioSesion?.nombre_rol}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <Link
              href="/adminpanel"
              className="rounded-lg bg-cyan-700 px-4 py-3 text-center font-semibold text-white transition hover:bg-cyan-800"
            >
              Panel de Usuario
            </Link>
            <Link
              href="/rutas"
              className="rounded-lg bg-cyan-700 px-4 py-3 text-center font-semibold text-white transition hover:bg-cyan-800"
            >
              Panel de Rutas
            </Link>
            <Link
              href="/horario"
              className="rounded-lg bg-cyan-700 px-4 py-3 text-center font-semibold text-white transition hover:bg-cyan-800"
            >
              Panel de Horario
            </Link>

            <button
              type="button"
              onClick={cerrarSesion}
              className="rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
