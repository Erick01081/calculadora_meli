/**
 * Módulo de cálculo de precios para MercadoLibre Colombia
 *
 * Modelo económico (basado en el Excel de referencia):
 *
 * 1. envioNeto = envio / (1 + IVA%)
 * 2. costosFijosNeto = costosFijos / (1 + IVA%)
 * 3. baseGravable = costoProducto + utilidad + envioNeto + costosFijosNeto
 * 4. impuesto = baseGravable * IVA%
 * 5. totalCostosGastos = baseGravable + impuesto
 * 6. precioVenta = totalCostosGastos / (1 - comision%)
 * 7. comisionML = precioVenta * comision%
 */

export interface ParametrosCalculo {
  costoProducto: number;
  porcentajeGanancia: number;
  porcentajeComision: number;
  porcentajeIVA: number;
  envio: number;
  costosFijos: number;
}

export interface ResultadoCalculo {
  precioPublicado: number;
  utilidad: number;
  envioNeto: number;
  costosFijosNeto: number;
  impuesto: number;
  totalCostosGastos: number;
  comisionML: number;
  gananciaFinal: number;
  margenReal: number;
}

export function calcularUtilidad(
  costoProducto: number,
  porcentajeGanancia: number
): number {
  return costoProducto * (porcentajeGanancia / 100);
}

export function calcularPrecioPublicado(
  parametros: ParametrosCalculo
): number {
  const { costoProducto, porcentajeGanancia, porcentajeComision, porcentajeIVA, envio, costosFijos } = parametros;

  const utilidad = calcularUtilidad(costoProducto, porcentajeGanancia);

  const factorIVA = 1 + (porcentajeIVA / 100);
  const envioNeto = envio / factorIVA;
  const costosFijosNeto = costosFijos / factorIVA;

  const baseGravable = costoProducto + utilidad + envioNeto + costosFijosNeto;
  const impuesto = baseGravable * (porcentajeIVA / 100);
  const totalCostosGastos = baseGravable + impuesto;

  const factorComision = 1 - (porcentajeComision / 100);
  if (factorComision <= 0) {
    throw new Error('La comisión no puede ser mayor o igual al 100%');
  }

  return totalCostosGastos / factorComision;
}

export function calcularPrecioCompleto(
  parametros: ParametrosCalculo
): ResultadoCalculo {
  const { costoProducto, porcentajeGanancia, porcentajeComision, porcentajeIVA, envio, costosFijos } = parametros;

  const utilidad = calcularUtilidad(costoProducto, porcentajeGanancia);

  // Valores netos (sin IVA): E5 = D5/(1+E7), E6 = D6/(1+E7)
  const factorIVA = 1 + (porcentajeIVA / 100);
  const envioNeto = envio / factorIVA;
  const costosFijosNeto = costosFijos / factorIVA;

  // =SUMA(D3+D4+E5+E6)*E7
  const baseGravable = costoProducto + utilidad + envioNeto + costosFijosNeto;
  const impuesto = baseGravable * (porcentajeIVA / 100);

  // =SUMA(D3+D4+E5+E6+D7)
  const totalCostosGastos = baseGravable + impuesto;

  // =D8/E8 donde E8 = (1 - comision%)
  const factorComision = 1 - (porcentajeComision / 100);
  if (factorComision <= 0) {
    throw new Error('La comisión no puede ser mayor o igual al 100%');
  }
  const precioPublicado = totalCostosGastos / factorComision;

  const comisionML = precioPublicado * (porcentajeComision / 100);
  const gananciaFinal = utilidad;
  const margenReal = (utilidad / precioPublicado) * 100;

  return {
    precioPublicado,
    utilidad,
    envioNeto,
    costosFijosNeto,
    impuesto,
    totalCostosGastos,
    comisionML,
    gananciaFinal,
    margenReal,
  };
}

export function formatearMoneda(valor: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(valor);
}

export function formatearPorcentaje(valor: number): string {
  return `${valor.toFixed(2)}%`;
}
