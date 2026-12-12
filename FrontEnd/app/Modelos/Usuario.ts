export interface RolUsuario {
  id_rol_usuario: number;
  nombre_rol: string;
}

export interface Persona {
  id_persona: number;
  nombre: string;
  segundo_nombre?: string;
  apellido: string;
  segundo_apellido?: string;
  telefono: string;
  correo_electronico: string;
  fecha_nacimiento: string;
  fecha_registro: string;
}

export interface Usuario {
  id_usuario: number;
  id_persona: number;
  id_rol_usuario: number;
  contrasena: string;
  estado_cuenta: boolean;
  
  persona: Persona;
  rol: RolUsuario;
}

export interface UsuarioForm {
  nombre: string;
  segundo_nombre?: string;
  apellido: string;
  segundo_apellido?: string;
  telefono: string;
  correo_electronico: string;
  fecha_nacimiento: string;
  contrasena: string;
  id_rol_usuario: number;
}
