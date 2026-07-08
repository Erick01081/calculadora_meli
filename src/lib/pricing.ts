/**
 * Módulo de cálculo de precios para MercadoLibre Colombia
 *
 * Modelo económico (basado en el Excel de referencia):
 *
 * 1. utilidad = costoProducto * ganancia%
 * 2. subtotal = costoProducto + envio + costosFijos + utilidad
 * 3. precioAntesIVA = subtotal / (1 - comision%)
 * 4. precioVenta = precioAntesIVA * (1 + IVA%)
 *
 * Fórmula base solicitada:
 * precioVenta = (B + C + D) / (1 - F) * (1 + E)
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
  const subtotal = costoProducto + envio + costosFijos + utilidad;

  const factorComision = 1 - (porcentajeComision / 100);
  if (factorComision === 0) {
    return 0;
  }
  if (factorComision < 0) {
    throw new Error('La comisión no puede ser mayor al 100%');
  }

  const factorIVA = 1 + (porcentajeIVA / 100);
  return (subtotal / factorComision) * factorIVA;
}

export function calcularPrecioCompleto(
  parametros: ParametrosCalculo
): ResultadoCalculo {
  const { costoProducto, porcentajeGanancia, porcentajeComision, porcentajeIVA, envio, costosFijos } = parametros;

  const utilidad = calcularUtilidad(costoProducto, porcentajeGanancia);

  const subtotal = costoProducto + envio + costosFijos + utilidad;
  const factorComision = 1 - (porcentajeComision / 100);
  if (factorComision === 0) {
    return {
      precioPublicado: 0,
      utilidad,
      envioNeto: envio,
      costosFijosNeto: costosFijos,
      impuesto: 0,
      totalCostosGastos: 0,
      comisionML: 0,
      gananciaFinal: 0,
      margenReal: 0,
    };
  }
  if (factorComision < 0) {
    throw new Error('La comisión no puede ser mayor al 100%');
  }

  const precioAntesIVA = subtotal / factorComision;
  const factorIVA = 1 + (porcentajeIVA / 100);
  const impuesto = precioAntesIVA * (porcentajeIVA / 100);
  const precioPublicado = precioAntesIVA * factorIVA;
  const totalCostosGastos = subtotal + impuesto;
  const comisionML = precioAntesIVA * (porcentajeComision / 100);
  const gananciaFinal = utilidad;
  const margenReal = precioPublicado > 0 ? (utilidad / precioPublicado) * 100 : 0;

  return {
    precioPublicado,
    utilidad,
    envioNeto: envio,
    costosFijosNeto: costosFijos,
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
