"use client";

import React, { useState } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function RegistroForm() {
  const [nombre, setNombre] = useState<string>("");
  const [segundonombre, setSegundoNombre] = useState<string>("");
  const [apellido, setApellido] = useState<string>("");
  const [segundoapellido, setSegundoApellido] = useState<string>("");
  const [telefono, setTelefono] = useState<string>("");
  const [correo_electronico, setCorreoElectronico] = useState<string>("");
  const [fecha_nacimiento, setFechaNacimiento] = useState<string>("");
  const [contrasena, setContrasena] = useState<string>("");

  const router = useRouter();

  async function registrar() {
    try {
      if (
        !nombre.trim() ||
        !apellido.trim() ||
        !telefono.trim() ||
        !correo_electronico.trim() ||
        !fecha_nacimiento.trim() ||
        !contrasena.trim()
      ) {
        Swal.fire({
          icon: "warning",
          title: "Uno o todos los campos requeridos estan vacios.",
          text: "Ingresa todos los campos requeridos(*).",
        });
        return;
      }

      const res = await axios.post("http://localhost:5000/api/usuario", {
        nombre,
        segundonombre: segundonombre || null,
        apellido,
        segundoapellido: segundoapellido || null,
        telefono,
        correo_electronico,
        fecha_nacimiento,
        contrasena,
        id_rol_usuario: 3,
      });

      if (res.status == 201) {
        Swal.fire({
          icon: "success",
          title: "¡Registro Exitoso!",
          text: "Tu cuenta ha sido creada correctamente.",
          confirmButtonColor: "#0891b2",
        });
        router.push("/");

        setNombre("");
        setSegundoNombre("");
        setApellido("");
        setSegundoApellido("");
        setTelefono("");
        setCorreoElectronico("");
        setFechaNacimiento("");
        setContrasena("");
      } else {
        Swal.fire({
          icon: "error",
          title: "¿Error al crear usuario?",
          text: "Tuvimos un error al intentar crear tu usuario",
          confirmButtonColor: "#ef4444",
        });
      }
    } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "¡Ocurrio un error!",
        text: "El registro no se pudo realizar",
        confirmButtonColor: "#EF4444",
      });
    }
  }

  return (
    <div className="relative flex min-h-screen w-full items-center overflow-x-hidden lg:h-screen">
      <div className="fixed inset-0 z-0">
        <Image
          src="/img/bus-pass.jpg"
          alt="Honduras504Pass - Registro"
          fill
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/45 to-slate-950/20"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/35"></div>
      </div>

      <div className="relative z-10 grid min-h-screen w-full grid-cols-1 items-center px-4 py-6 sm:px-8 lg:h-screen lg:grid-cols-2 lg:px-0 lg:py-0">
        <div className="flex w-full justify-center lg:justify-end lg:pr-10">
          <div className="flex w-full max-w-[500px] flex-col justify-center">
            <div className="mb-3">
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur-md">
                TRANSPORTE INTELIGENTE 🇭🇳
              </span>
              <h1 className="text-2xl font-extrabold leading-[1.12] text-white sm:text-3xl">
                Únete a <br />
                <span className="texto-bandera-hn text-4xl tracking-tight">
                  Honduras504Pass
                </span>
              </h1>
              <p className="mt-1.5 text-xs text-slate-200 drop-shadow">
                Crea tu cuenta y obtén tu pase digital para viajar sin efectivo.
              </p>
            </div>

            <form className="w-full rounded-2xl border border-white/20 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5">
              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-0.5 text-base font-bold text-slate-900 sm:text-lg">
                  Ingresa tu información personal
                </legend>
                <p className="mb-3 text-[11px] text-slate-500">
                  Completa tus datos para registrar tu perfil
                </p>

                <div className="mb-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Nombre(*):
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      placeholder="Ej. Cristhian"
                      autoComplete="given-name"
                      required
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Segundo Nombre:
                    </label>
                    <input
                      type="text"
                      id="middle-name"
                      name="middle-name"
                      placeholder="Ej. Mauricio"
                      autoComplete="additional-name"
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                      value={segundonombre}
                      onChange={(e) => setSegundoNombre(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Apellido(*):
                    </label>
                    <input
                      type="text"
                      id="last-name"
                      name="last-name"
                      placeholder="Ej. Castañeda"
                      autoComplete="family-name"
                      required
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                      value={apellido}
                      onChange={(e) => setApellido(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Segundo Apellido (opcional):
                    </label>
                    <input
                      type="text"
                      id="second-last-name"
                      name="second-last-name"
                      placeholder="Ej. Bean"
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                      value={segundoapellido}
                      onChange={(e) => setSegundoApellido(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Teléfono(*):
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      placeholder="Ej. +504 9958-5621"
                      autoComplete="tel"
                      required
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Correo electrónico(*):
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="correo@ejemplo.com"
                      autoComplete="email"
                      required
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                      value={correo_electronico}
                      onChange={(e) => setCorreoElectronico(e.target.value)}
                    />
                  </div>
                </div>

                {/* Fecha de nacimiento */}
                <div className="mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Fecha de nacimiento(*):
                    </label>
                    <input
                      type="date"
                      id="date-of-birth"
                      name="date-of-birth"
                      autoComplete="bday"
                      required
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                      value={fecha_nacimiento}
                      onChange={(e) => setFechaNacimiento(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="mb-0.5 text-[11px] font-semibold text-slate-700">
                      Contraseña (Minimo 8 caracteres)(*):
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      placeholder="********"
                      minLength={8}
                      required
                      value={contrasena}
                      onChange={(e) => setContrasena(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 sm:text-sm"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full cursor-pointer rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition duration-200 hover:bg-cyan-700 hover:shadow-lg"
                  onClick={registrar}
                >
                  Registrarse
                </button>

                <div className="mt-2.5 text-center text-xs text-slate-600">
                  <h1>¿Ya tienes una cuenta creada?</h1>
                  <Link
                    href="/login"
                    className="font-semibold text-cyan-600 hover:text-cyan-700 hover:underline"
                  >
                    Iniciar Sesion
                  </Link>
                </div>
              </fieldset>
            </form>
          </div>
          <div className="hidden lg:block"></div>
        </div>
      </div>
    </div>
  );
}
