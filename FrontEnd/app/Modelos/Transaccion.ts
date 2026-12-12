import { Usuario } from "./Usuario";
import { nombreplanmodal } from "./planes";

export interface estadoplanmodal {
  id_estado_plan: number;
  nombre_estado_plan: string;
}

export interface plancompramodal {
  id_plan_compra: number;
  fecha_inicio: string;
  fecha_compra: string;
  fecha_expiracion: string;
  dias_comprados: number;
  precio_pagado: string;
  id_nombre_plan: number;
  id_usuario: number;
  id_estado_plan: number;

  nombreplan?: nombreplanmodal;
  usuario?: Usuario;
  estadoplan?: estadoplanmodal;
}

export interface saldoactualmodal {
  id_saldo_actual: number;
  fecha_expiracion: string;
  estado_plan: estadoplanmodal;
  id_usuario: number;
  usuario?: Usuario;
}

export interface metodopagomodal {
  id_metodo_pago: number;
  nombre_metodo_pago: string;
}

export interface estadotransaccionmodal {
  id_estado_transaccion: number;
  nombre_estado_transaccion: string;
}

export interface transaccionmodal {
  id_transaccion: number;
  fecha_transaccion: string;
  numero_referencia: string;
  monto_transaccion: string;
  id_plan_compra: number;
  id_metodo_pago: number;
  id_estado_transaccion: number;

  plancompra?: plancompramodal;
  metodopago?: metodopagomodal;
  estadotransaccion?: estadotransaccionmodal;
}
