import { Horario } from "./Horario";
import { UnidadTransporte } from "./UnidadTransporte";

export interface Jornada {
  id_jornada: number;
  id_horario: number;
  id_unidad_transporte: number;

  horario?: Horario;
  unidadtransporte?: UnidadTransporte;
}
