import { UnidadTransporte } from "./UnidadTransporte";
import { Ruta } from "./Ruta";

export interface UnidadRuta {
  id_unidad_transporte: number;
  id_ruta: number;

  unidadtransporte?: UnidadTransporte;
  ruta?: Ruta;
}
