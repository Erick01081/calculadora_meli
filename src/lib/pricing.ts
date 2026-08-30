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
  modo?: ModoCalculo;
}

export type ModoCalculo = 'toner' | 'originales';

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
  ivaVenta: number;
  ivaCompra: number;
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
  const { costoProducto, porcentajeGanancia, porcentajeComision, porcentajeIVA, envio, costosFijos, modo = 'toner' } = parametros;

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
  if (modo === 'originales') {
    const ivaCompra = costoProducto * (porcentajeIVA / 100) / factorIVA;
    const factorNeto = 1 - (porcentajeComision / 100) / factorIVA - (porcentajeIVA / 100) / factorIVA;
    if (factorNeto <= 0) {
      throw new Error('La combinación de comisión e IVA no permite calcular un precio válido');
    }
    return (subtotal - ivaCompra) / factorNeto;
  }
  return (subtotal / factorComision) * factorIVA;
}

export function calcularPrecioCompleto(
  parametros: ParametrosCalculo
): ResultadoCalculo {
  const { costoProducto, porcentajeGanancia, porcentajeComision, porcentajeIVA, envio, costosFijos, modo = 'toner' } = parametros;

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
      ivaVenta: 0,
      ivaCompra: 0,
    };
  }
  if (factorComision < 0) {
    throw new Error('La comisión no puede ser mayor al 100%');
  }

  const factorIVA = 1 + (porcentajeIVA / 100);
  const precioPublicado = calcularPrecioPublicado(parametros);
  const precioAntesIVA = precioPublicado / factorIVA;
  const ivaVenta = precioPublicado - precioAntesIVA;
  const ivaCompra = modo === 'originales' ? costoProducto - (costoProducto / factorIVA) : 0;
  const impuesto = ivaVenta - ivaCompra;
  const totalCostosGastos = subtotal + impuesto;
  const comisionML = precioAntesIVA * (porcentajeComision / 100);
  const gananciaFinal = precioPublicado - costoProducto - envio - costosFijos - impuesto - comisionML;
  const margenReal = precioPublicado > 0 ? (gananciaFinal / precioPublicado) * 100 : 0;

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
    ivaVenta,
    ivaCompra,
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
