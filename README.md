# Calculadora de Precios MercadoLibre Colombia

Herramienta profesional para calcular el precio exacto de publicación en MercadoLibre Colombia, considerando comisiones, IVA, envío y costos fijos para obtener la utilidad deseada.

## Características

- ✅ Cálculo en tiempo real del precio de publicación
- ✅ Considera comisión de MercadoLibre, IVA, envío y costos fijos
- ✅ Muestra desglose completo de costos y ganancias
- ✅ Simulación rápida con diferentes porcentajes de ganancia (10%, 20%, 30%, 40%)
- ✅ Interfaz moderna y responsive
- ✅ Sliders interactivos para ajustar porcentajes
- ✅ Formateo de moneda colombiana (COP)

## Modelo Económico

La aplicación utiliza la siguiente fórmula para calcular el precio de publicación:

```
precio_publicado = ((costo_producto + envio + costos_fijos + utilidad) / (1 - comision)) * (1 + iva)
```

Donde:
- `utilidad = costo_producto * porcentaje_ganancia`
- `comision_ml = precio_publicado * porcentaje_comision`
- `iva = precio_publicado * porcentaje_iva`

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:4321`

## Construcción

```bash
npm run build
```

## Vista Previa

```bash
npm run preview
```

## Tecnologías

- **Astro** - Framework web moderno
- **TypeScript** - Tipado estático
- **CSS** - Estilos personalizados

## Estructura del Proyecto

```
src/
├── lib/
│   └── pricing.ts          # Lógica de cálculo
├── components/              # Componentes Astro (no utilizados en versión final)
├── layouts/
│   └── Layout.astro        # Layout principal
└── pages/
    └── index.astro         # Página principal
```

## Valores por Defecto

- **% de Ganancia Deseada**: 20% (rango configurable de 0% a 300%)
- **Comisión MercadoLibre**: 18.5%
- **IVA**: 19%
- **Envío Fijo**: 9,500 COP
- **Costos Fijos Adicionales**: 0 COP

## Licencia

Este proyecto es una herramienta de código abierto para vendedores de MercadoLibre Colombia.
