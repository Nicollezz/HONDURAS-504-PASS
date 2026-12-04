import { Ruta } from './Ruta';
import { Destino } from './Destino';
import { EstadoServicio } from './EstadoServicio';

export interface Horario {
    id_horario: number;
    precio: number | string;
    fecha_laboral: string;
    id_admin: number;
    id_destino: number;
    id_ruta: number;
    estado_servicio: number;

    ruta?: Ruta;
    destino?: Destino;
    estado?: EstadoServicio;
}