"use client";
import { useAuthContext } from "@/providers/AuthProvider";
import React, { useState } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import Link from "next/link";

export default function LoginForm() {
  const { iniciarSesion } = useAuthContext();
  const [correo_electronico, setCorreoElectronico] = useState<string>("");
  const [contrasena, setContrasena] = useState<string>("");

  async function login() {
    if (!correo_electronico.trim() || !contrasena.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Informacion Faltante",
        text: "Uno o todos los campos estan vacios",
        confirmButtonColor: "#DC2626",
      });
      return;
    }
    try {
      await iniciarSesion(correo_electronico, contrasena);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Credenciales Invalidas",
        text: "Correo o contraseña incorrecta, intenta de nuevo",
        confirmButtonColor: "#DC2626",
      });
      console.log(error);
    }
  }

  return (
    <>
      <div className="m-0 bg-slate-950 p-0 lg:h-screen lg:overflow-hidden">
        <div className="relative flex min-h-screen w-full items-center lg:h-screen">
          <div className="fixed inset-0 z-0">
            <Image
              src="/img/bus-pass.jpg"
              alt="Honduras504Pass"
              fill
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/45 to-slate-950/20"></div>
          </div>

          <div className="relative z-10 grid min-h-screen w-full grid-cols-1 items-center px-4 py-6 lg:h-screen lg:grid-cols-2 lg:py-0">
            <div className="flex w-full justify-center lg:justify-end lg:pr-10">
              <div className="flex w-full max-w-[500px] flex-col justify-center">
                <div className="mb-3 text-left">
                  <span className="inline-block rounded-full border border-white/10 bg-slate-900/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur-md">
                    Transporte inteligente 🇭🇳
                  </span>

                  <h1 className="mt-2 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                    Únete a
                    <span className="texto-bandera-hn"> Honduras504Pass </span>
                  </h1>

                  <p className="mt-1.5 text-xs text-slate-200 sm:text-sm">
                    Crea tu cuenta y obtén tu pase digital para viajar sin
                    efectivo.
                  </p>
                </div>

                <form className="w-full rounded-2xl border border-white/20 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5">
                  <fieldset className="m-0 border-0 p-0">
                    <legend className="mb-0.5 w-full text-base font-bold text-slate-900 sm:text-lg">
                      Ingresa tu información personal
                    </legend>

                    <p className="mb-3 text-[11px] text-slate-500">
                      Completa tus datos para registrar tu perfil.
                    </p>

                    <div className="mb-4 flex flex-col">
                      <label
                        id="email"
                        className="mb-1.5 text-sm font-semibold text-slate-700"
                      >
                        {" "}
                        Correo electrónico:
                      </label>
                      <input
                        type="email"
                        placeholder="Ingrese su correo electronico"
                        className="rounded-lg bg-slate-100 px-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                        value={correo_electronico}
                        onChange={(e) => setCorreoElectronico(e.target.value)}
                      />
                    </div>
                    <div className="mb-4 flex flex-col">
                      <label className="mb-1.5 text-sm font-semibold text-slate-700">
                        Contraseña:
                      </label>
                      <input
                        type="password"
                        placeholder="********"
                        className="rounded-lg bg-slate-100 px-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                      />
                    </div>

                    <button
                      type="button"
                      className="w-full cursor-pointer rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white shadow transition duration-200 hover:bg-indigo-700"
                      onClick={login}
                    >
                      Iniciar sesion
                    </button>

                    <div className="flex w-full flex-col items-center justify-between">
                      <p className="mt-6 text-center text-sm text-slate-600">
                        ¿Aún no tienes cuenta?
                        <Link
                          href="/registro"
                          className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          Regístrate aquí
                        </Link>
                      </p>
                    </div>
                  </fieldset>
                </form>
              </div>
            </div>

            <div className="hidden lg:block"></div>
          </div>
        </div>
      </div>
    </>
  );
}
