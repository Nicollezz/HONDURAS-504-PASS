"use client";
import React, { useContext, useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Plantilla } from "../app/Modelos/Plantilla";
import { AuthContext } from "../context/AuthContext";
import { UsuarioSesion } from "../app/Modelos/UsuarioSesion";

import Swal from "sweetalert2";

export default function AuthProvider({ children }: Plantilla) {
  const [usuarioSesion, setUsuarioSesion] = useState<UsuarioSesion | null>(
    null,
  );

  const [authCargando, setauthCargando] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    try {
      const sesionGuardada = localStorage.getItem("usuario_honduras504pass");
      const tokenGuardado = localStorage.getItem("token_honduras504pass");

      if (sesionGuardada && tokenGuardado) {
        setUsuarioSesion(JSON.parse(sesionGuardada));
        setToken(tokenGuardado);
      }
    } catch (error) {
      console.error("Error al recuperar la sesion", error);
      localStorage.removeItem("usuario_honduras504pass");
      localStorage.removeItem("token_honduras504pass");
    } finally {
      setauthCargando(false);
    }
  }, []);

  async function iniciarSesion(correo_electronico: string, contrasena: string) {
    try {
      const res = await axios.post("http://localhost:5000/api/login", {
        correo_electronico,
        contrasena,
      });

      setUsuarioSesion(res.data.usuario);
      setToken(res.data.token);
      localStorage.setItem(
        "usuario_honduras504pass",
        JSON.stringify(res.data.usuario),
      );

      localStorage.setItem("token_honduras504pass", res.data.token);
      await Swal.fire({
        icon: "success",
        title: `¡Bienvenido, ${res.data.usuario.nombre}!`,
        text: "Nos alegra verte de nuevo en Honduras504Pass",
        confirmButtonColor: "#0891b2",
      });

      const usuario = res.data.usuario;

      if (usuario.id_rol_usuario === 1) {
        router.push("/panelAdmin");
      } else if (usuario.id_rol_usuario === 2) {
        router.push("/operadorruta");
      } else if (usuario.id_rol_usuario === 3) {
        router.push("/usuario");
      } else {
        router.push("/");
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("Error de Axios:", error.response?.data);
      } else {
        console.log("Ocurrio un error no esperado: ", error);
      }
      throw error;
    }
  }

  function cerrarSesion() {
    setUsuarioSesion(null);
    setToken(null);
    localStorage.removeItem("usuario_honduras504pass");
    localStorage.removeItem("token_honduras504pass");
    router.push("/");
  }

  return (
    <AuthContext.Provider
      value={{
        usuarioSesion,
        token,
        authCargando,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}
