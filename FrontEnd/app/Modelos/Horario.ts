import { Ruta } from "./Ruta";
import { Destino } from "./Destino";
import { EstadoServicio } from "./EstadoServicio";
import { Turno } from "./Turno";

export interface Horario {
  id_horario: number;
  precio: number | string;
  fecha_laboral: string;
  id_admin: number;
  id_destino: number;
  id_ruta: number;
  id_turno: number;
  id_estado_servicio: number;

  ruta?: Ruta;
  destino?: Destino;
  estadoservicio?: EstadoServicio;
  turno?: Turno;
}
