"use client";
import { createContext } from "react";
import { AuthInterface } from "@/app/Modelos/UsuarioSesion";

export const AuthContext = createContext<AuthInterface>({
  usuarioSesion: null,
  token: null,
  authCargando: true,
  iniciarSesion: async () => {},
  cerrarSesion: () => {},
});
