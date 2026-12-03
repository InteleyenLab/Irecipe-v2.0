# RestaurantMenuFlow

Herramienta de apoyo para restaurantes que quieren revisar precios de carta con una lógica transparente.

## Problema

El precio de un plato no depende solo de los ingredientes: también incluye tiempo de preparación, mano de obra y margen objetivo.

## Qué incluye

- Modelo tipado de platos.
- Cálculo de mano de obra por minutos de preparación.
- Costo total por plato.
- Precio sugerido redondeado para carta.
- Pruebas automatizadas del motor de precios.

## Arquitectura

- `src/menuPricing.ts`: lógica de dominio.
- `tests/menuPricing.test.ts`: pruebas de comportamiento.
- La interfaz del repositorio puede evolucionar sobre este núcleo.

## Uso local

```bash
npm install
npm test
npm run build
```

## Estado

MVP de pricing gastronómico. No pretende sustituir ingeniería de menú, análisis de competencia ni decisiones del restaurante.