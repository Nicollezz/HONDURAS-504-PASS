export interface PlanCompra {
  id_plan_compra: number;
  fecha_inicio: string;
  fecha_compra: string;
  fecha_expiracion: string;
  dias_comprados: number;
  precio_pagado: string;
  id_nombre_plan: number;
  id_usuario: number;
  id_estado_plan: number;
}

export interface MetodoPago {
  id_metodo_pago: number;
  nombre_metodo_pago: string;
}

export interface EstadoTransaccion {
  id_estado_transaccion: number;
  nombre_estado_transaccion: string;
}

export interface Transaccion {
  id_transaccion: number;
  fecha_transaccion: string;
  numero_referencia: string;
  monto_transaccion: string;
  id_plan_compra: number;
  id_metodo_pago: number;
  id_estado_transaccion: number;

  plancompra?: PlanCompra;
  metodopago?: MetodoPago;
  estadotransaccion?: EstadoTransaccion;
}
