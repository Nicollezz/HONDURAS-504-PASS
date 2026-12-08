export interface UsuarioSesion {
  id_usuario: number;
  id_persona: number;
  nombre: string;
  segundo_nombre: string;
  apellido: string;
  segundo_apellido: string;
  correo_electronico: string;
  id_rol_usuario: number;
  nombre_rol: string;
}

export interface AuthInterface {
  usuarioSesion: UsuarioSesion | null;
  token: string | null;
  authCargando: boolean;
  iniciarSesion: (nombre: string, contraseña: string) => Promise<void>;
  cerrarSesion: () => void;
}
