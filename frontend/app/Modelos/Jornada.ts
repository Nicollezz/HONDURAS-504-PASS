import { Horario } from './Horario';
import { UnidadTransporte } from './UnidadTransporte';

export interface Jornada {
    id_jornada: number;
    hora_entrada: string;
    hora_salida: string;
    id_horario: number;
    id_unidad_transporte: number;

    horario?: Horario;
    unidad?: UnidadTransporte;
}