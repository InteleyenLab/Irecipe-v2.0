import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================
// iRecipe PRO - Utilidades
// ============================================

import type { UnidadMedida, Insumo, Receta, IngredienteReceta, InfoNutricional } from '@/types';

// ============================================
// Conversiones de Unidades
// ============================================

interface FactorConversion {
  aBase: number; // Factor para convertir a unidad base (g o ml)
  fromBase: number; // Factor para convertir desde unidad base
}

const factoresPeso: Record<UnidadMedida, FactorConversion> = {
  kg: { aBase: 1000, fromBase: 0.001 },
  g: { aBase: 1, fromBase: 1 },
  lb: { aBase: 453.592, fromBase: 0.00220462 },
  oz: { aBase: 28.3495, fromBase: 0.035274 },
  l: { aBase: 1000, fromBase: 0.001 },
  ml: { aBase: 1, fromBase: 1 },
  taza: { aBase: 240, fromBase: 0.00416667 },
  cda: { aBase: 15, fromBase: 0.0666667 },
  cdta: { aBase: 5, fromBase: 0.2 },
  pza: { aBase: 1, fromBase: 1 },
  unidad: { aBase: 1, fromBase: 1 },
  paquete: { aBase: 1, fromBase: 1 },
  manojo: { aBase: 1, fromBase: 1 },
  rama: { aBase: 1, fromBase: 1 },
  rebanada: { aBase: 1, fromBase: 1 },
};

// Densidades aproximadas para conversión peso-volumen (g/ml)
const densidades: Record<string, number> = {
  harina: 0.59,
  azucar: 0.85,
  azucar_glas: 0.48,
  mantequilla: 0.911,
  leche: 1.03,
  crema: 1.01,
  aceite: 0.92,
  miel: 1.42,
  cacao: 0.43,
  default: 1,
};

export function convertirUnidad(
  cantidad: number,
  desde: UnidadMedida,
  hacia: UnidadMedida
): number {
  // Si son la misma unidad, no convertir
  if (desde === hacia) return cantidad;
  
  // Convertir a unidad base
  const enBase = cantidad * factoresPeso[desde].aBase;
  
  // Convertir desde unidad base
  return enBase * factoresPeso[hacia].fromBase;
}

export function convertirVolumenAPeso(
  cantidad: number,
  unidadVolumen: UnidadMedida,
  tipoInsumo: string
): number {
  const enMl = convertirUnidad(cantidad, unidadVolumen, 'ml');
  const densidad = densidades[tipoInsumo.toLowerCase()] || densidades.default;
  return enMl * densidad;
}

export function convertirPesoAVolumen(
  cantidad: number,
  unidadPeso: UnidadMedida,
  tipoInsumo: string
): number {
  const enGramos = convertirUnidad(cantidad, unidadPeso, 'g');
  const densidad = densidades[tipoInsumo.toLowerCase()] || densidades.default;
  return enGramos / densidad;
}

// ============================================
// Cálculos de Costos
// ============================================

/**
 * Calcula el costo de un ingrediente en una receta considerando el rendimiento del insumo.
 * Usa el costo por unidad neta (costoKgNeto) si está disponible, de lo contrario calcula proporcionalmente.
 */
export function calcularCostoIngrediente(
  ingrediente: IngredienteReceta
): number {
  const insumo = ingrediente.insumo;

  // Si el insumo tiene costoKgNeto calculado (producto con limpieza), usar ese valor
  if (insumo.costoKgNeto && insumo.costoKgNeto > 0) {
    // Convertir cantidad a la unidad base para cálculo
    const unidadBase = (['kg', 'g', 'lb', 'oz'].includes(insumo.unidad)) ? 'kg' : (['l', 'ml', 'taza', 'cda', 'cdta'].includes(insumo.unidad) ? 'l' : insumo.unidad);
    
    let cantidadEnKg = ingrediente.cantidad;
    
    // Convertir a kg o L según corresponda
    if (unidadBase === 'kg') {
      cantidadEnKg = convertirUnidad(ingrediente.cantidad, ingrediente.unidad, 'kg');
    } else if (unidadBase === 'l') {
      cantidadEnKg = convertirUnidad(ingrediente.cantidad, ingrediente.unidad, 'l');
    }
    
    // El costoKgNeto ya incluye el factor de rendimiento, así que multiplicamos directamente
    return cantidadEnKg * insumo.costoKgNeto;
  }

  // Fallback: método tradicional (para insumos sin limpieza)
  const unidadBase = (['kg', 'g', 'lb', 'oz'].includes(insumo.unidad)) ? 'g' : (['l', 'ml', 'taza', 'cda', 'cdta'].includes(insumo.unidad) ? 'ml' : insumo.unidad);

  const cantidadBase = convertirUnidad(
    ingrediente.cantidad,
    ingrediente.unidad,
    unidadBase as UnidadMedida
  );

  const contenidoBase = convertirUnidad(
    insumo.contenidoNeto || 1,
    insumo.unidadContenido || insumo.unidad,
    unidadBase as UnidadMedida
  );

  // Calcular costo proporcional considerando el rendimiento
  const rendimientoFactor = (insumo.rendimiento || 100) / 100;
  const contenidoEfectivoBase = contenidoBase * rendimientoFactor;

  return (cantidadBase / contenidoEfectivoBase) * insumo.precio;
}

/**
 * Calcula el costo de un ingrediente usando peso neto (producto limpio).
 * Este es el método recomendado para recetas que usan productos con pérdida.
 */
export function calcularCostoIngredienteConRendimiento(
  cantidadNeta: number,
  unidad: UnidadMedida,
  insumo: Insumo
): number {
  // Si el insumo tiene costoKgNeto, usarlo directamente
  if (insumo.costoKgNeto && insumo.costoKgNeto > 0) {
    const cantidadEnKg = convertirUnidad(cantidadNeta, unidad, 'kg');
    return cantidadEnKg * insumo.costoKgNeto;
  }
  
  // Fallback: calcular usando el rendimiento
  const rendimientoFactor = (insumo.rendimiento || 100) / 100;
  const precioPorUnidad = insumo.precio / (insumo.contenidoNeto || 1);
  return (cantidadNeta / rendimientoFactor) * precioPorUnidad;
}

export function calcularCostoReceta(receta: Receta): number {
  return receta.ingredientes.reduce(
    (total, ing) => total + calcularCostoIngrediente(ing),
    0
  );
}

export function calcularPrecioSugerido(
  costo: number,
  margenGanancia: number
): number {
  return costo / (1 - margenGanancia / 100);
}

export function calcularMargenReal(
  precioVenta: number,
  costo: number
): number {
  if (precioVenta <= 0) return 0;
  return ((precioVenta - costo) / precioVenta) * 100;
}

// ============================================
// Escalado de Recetas
// ============================================

export function escalarReceta(
  receta: Receta,
  nuevasPorciones: number
): Receta {
  const factorEscala = nuevasPorciones / receta.porcionesOriginales;
  
  const ingredientesEscalados = receta.ingredientes.map(ing => ({
    ...ing,
    cantidad: ing.cantidadOriginal * factorEscala,
  }));
  
  const costoTotal = ingredientesEscalados.reduce(
    (total, ing) => total + calcularCostoIngrediente({ ...ing, cantidad: ing.cantidad }),
    0
  );
  
  return {
    ...receta,
    porciones: nuevasPorciones,
    ingredientes: ingredientesEscalados,
    costoTotal,
    costoPorPorcion: costoTotal / nuevasPorciones,
    precioSugerido: calcularPrecioSugerido(costoTotal / nuevasPorciones, receta.margenGanancia),
  };
}

// ============================================
// Cálculos Nutricionales
// ============================================

export function calcularInfoNutricionalReceta(receta: Receta): InfoNutricional {
  const total: InfoNutricional = {
    porcion: 0,
    unidadPorcion: 'g',
    calorias: 0,
    proteinas: 0,
    carbohidratos: 0,
    grasas: 0,
    grasasSaturadas: 0,
    azucares: 0,
    fibra: 0,
    sodio: 0,
  };
  
  receta.ingredientes.forEach(ing => {
    const info = ing.insumo.infoNutricional;
    if (!info) return;
    
    // Convertir cantidad a gramos
    let cantidadGramos: number;
    if (['kg', 'g', 'lb', 'oz'].includes(ing.unidad)) {
      cantidadGramos = convertirUnidad(ing.cantidad, ing.unidad, 'g');
    } else {
      cantidadGramos = convertirVolumenAPeso(ing.cantidad, ing.unidad, ing.insumo.nombre);
    }
    
    const factor = cantidadGramos / 100; // Info nutricional es por 100g
    
    total.calorias += (info.calorias || 0) * factor;
    total.proteinas += (info.proteinas || 0) * factor;
    total.carbohidratos += (info.carbohidratos || 0) * factor;
    total.grasas += (info.grasas || 0) * factor;
    total.grasasSaturadas = (total.grasasSaturadas || 0) + ((info.grasasSaturadas || 0) * factor);
    total.azucares = (total.azucares || 0) + ((info.azucares || 0) * factor);
    total.fibra = (total.fibra || 0) + ((info.fibra || 0) * factor);
    total.sodio = (total.sodio || 0) + ((info.sodio || 0) * factor);
  });
  
  return total;
}

export function calcularInfoNutricionalPorPorcion(
  infoTotal: InfoNutricional,
  porciones: number
): InfoNutricional {
  return {
    ...infoTotal,
    porcion: infoTotal.porcion / porciones,
    calorias: infoTotal.calorias / porciones,
    proteinas: infoTotal.proteinas / porciones,
    carbohidratos: infoTotal.carbohidratos / porciones,
    grasas: infoTotal.grasas / porciones,
    grasasSaturadas: (infoTotal.grasasSaturadas || 0) / porciones,
    azucares: (infoTotal.azucares || 0) / porciones,
    fibra: (infoTotal.fibra || 0) / porciones,
    sodio: (infoTotal.sodio || 0) / porciones,
  };
}

// ============================================
// Identificación de Alérgenos
// ============================================

const alergenosPorIngrediente: Record<string, string[]> = {
  harina: ['gluten'],
  trigo: ['gluten'],
  centeno: ['gluten'],
  cebada: ['gluten'],
  avena: ['gluten'],
  leche: ['lactosa'],
  crema: ['lactosa'],
  mantequilla: ['lactosa'],
  queso: ['lactosa'],
  yogurt: ['lactosa'],
  huevo: ['huevo'],
  claras: ['huevo'],
  yemas: ['huevo'],
  soya: ['soya'],
  tofu: ['soya'],
  nuez: ['nueces'],
  almendra: ['nueces'],
  avellana: ['nueces'],
  mani: ['mani'],
  cacahuate: ['mani'],
  mariscos: ['mariscos'],
  camaron: ['mariscos'],
  sesamo: ['sesamo'],
  ajonjoli: ['sesamo'],
  sulfitos: ['sulfitos'],
  mostaza: ['mostaza'],
};

export function detectarAlergenos(nombreInsumo: string): string[] {
  const nombre = nombreInsumo.toLowerCase();
  const alergenos: string[] = [];
  
  for (const [ingrediente, listaAlergenos] of Object.entries(alergenosPorIngrediente)) {
    if (nombre.includes(ingrediente)) {
      alergenos.push(...listaAlergenos);
    }
  }
  
  return [...new Set(alergenos)];
}

export function obtenerAlergenosReceta(receta: Receta): string[] {
  const todosAlergenos: string[] = [];
  
  receta.ingredientes.forEach(ing => {
    const delInsumo = ing.insumo.alergenos || [];
    const detectados = detectarAlergenos(ing.insumo.nombre);
    todosAlergenos.push(...delInsumo, ...detectados);
  });
  
  return [...new Set(todosAlergenos)];
}

// ============================================
// Formateo
// ============================================

export function formatCurrency(
  valor: number | undefined | null,
  moneda: string = 'COP',
  simbolo: string = '$'
): string {
  if (valor === undefined || valor === null) return `${simbolo} 0 ${moneda}`;
  return `${simbolo} ${valor.toLocaleString('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })} ${moneda}`;
}

export function formatNumber(valor: number | undefined | null, decimales: number = 2): string {
  if (valor === undefined || valor === null) return '0';
  return valor.toLocaleString('es-CO', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}

export function formatDate(fecha: string | Date): string {
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return d.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateShort(fecha: string | Date): string {
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return d.toLocaleDateString('es-CO', {
    year: '2-digit',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  if (horas > 0) {
    return `${horas}h ${mins}m`;
  }
  return `${mins}m`;
}

// ============================================
// Generación de IDs
// ============================================

export function generateId(): string {
  return crypto.randomUUID();
}

export function generateCodigoBarras(): string {
  return Math.random().toString().slice(2, 14);
}

// ============================================
// Validaciones
// ============================================

export function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validarTelefono(telefono: string): boolean {
  return /^[+]?[\d\s-]{7,}$/.test(telefono);
}

// ============================================
// Cálculos de Producción
// ============================================

export function calcularTiempoTotalProduccion(
  tiempoPreparacion: number,
  tiempoCoccion: number,
  cantidadLotes: number = 1
): number {
  // Asume que la cocción puede hacerse en paralelo para múltiples lotes
  return tiempoPreparacion * cantidadLotes + tiempoCoccion;
}

export function calcularCostoManoObra(
  tiempoMinutos: number,
  salarioMensual: number,
  horasTrabajoDia: number = 8,
  diasTrabajoSemana: number = 6
): number {
  const horasMes = horasTrabajoDia * diasTrabajoSemana * 4.33; // ~4.33 semanas por mes
  const valorHora = salarioMensual / horasMes;
  const valorMinuto = valorHora / 60;
  return tiempoMinutos * valorMinuto;
}

export function calcularCostoServicios(
  tiempoMinutos: number,
  costosServiciosMensual: number,
  horasTrabajoDia: number = 8,
  diasTrabajoSemana: number = 6
): number {
  const horasMes = horasTrabajoDia * diasTrabajoSemana * 4.33;
  const valorHora = costosServiciosMensual / horasMes;
  const valorMinuto = valorHora / 60;
  return tiempoMinutos * valorMinuto;
}

// ============================================
// Análisis Predictivo Simple
// ============================================

export function proyectarCostoFuturo(
  historialPrecios: { fecha: string; precio: number }[],
  mesesProyeccion: number = 3
): number {
  if (historialPrecios.length < 2) {
    return historialPrecios[historialPrecios.length - 1]?.precio || 0;
  }
  
  // Calcular tasa de cambio promedio mensual
  const cambios: number[] = [];
  for (let i = 1; i < historialPrecios.length; i++) {
    const cambio = (historialPrecios[i].precio - historialPrecios[i - 1].precio) / historialPrecios[i - 1].precio;
    cambios.push(cambio);
  }
  
  const tasaPromedio = cambios.reduce((a, b) => a + b, 0) / cambios.length;
  const precioActual = historialPrecios[historialPrecios.length - 1].precio;
  
  // Proyectar
  return precioActual * Math.pow(1 + tasaPromedio, mesesProyeccion);
}

// ============================================
// Sugerencias IA (Simuladas)
// ============================================

export function sugerirRecetasPorIngredientes(
  ingredientesDisponibles: Insumo[],
  todasRecetas: Receta[]
): Receta[] {
  const idsDisponibles = new Set(ingredientesDisponibles.map(i => i.id));
  
  return todasRecetas
    .map(receta => {
      const ingredientesNecesarios = receta.ingredientes.length;
      const ingredientesDisponibles = receta.ingredientes.filter(
        ing => idsDisponibles.has(ing.insumoId) || ing.opcional
      ).length;
      
      const porcentaje = ingredientesDisponibles / ingredientesNecesarios;
      return { receta, porcentaje };
    })
    .filter(({ porcentaje }) => porcentaje >= 0.7) // Al menos 70% de ingredientes
    .sort((a, b) => b.porcentaje - a.porcentaje)
    .map(({ receta }) => receta);
}

export function sugerirSustitutos(
  insumo: Insumo,
  todosInsumos: Insumo[]
): Insumo[] {
  // Buscar insumos similares por categoría
  return todosInsumos.filter(i => 
    i.id !== insumo.id && 
    i.categoria === insumo.categoria &&
    i.stock > i.stockMinimo
  );
}

export function sugerirOptimizacionCostos(
  receta: Receta,
  todosInsumos: Insumo[]
): { ingrediente: string; sugerencia: string; ahorroEstimado: number }[] {
  const sugerencias: { ingrediente: string; sugerencia: string; ahorroEstimado: number }[] = [];
  
  receta.ingredientes.forEach(ing => {
    // Buscar alternativas más baratas
    const alternativas = todosInsumos.filter(i => 
      i.id !== ing.insumo.id && // Changed ing.insumoId to ing.insumo.id for consistency with other filters
      i.categoria === ing.insumo.categoria &&
      i.precio < ing.insumo.precio
    );
    
    if (alternativas.length > 0) {
      const mejorAlternativa = alternativas.sort((a, b) => a.precio - b.precio)[0];
      const ahorro = ing.costo - (ing.costo * (mejorAlternativa.precio / ing.insumo.precio));
      
      sugerencias.push({
        ingrediente: ing.insumo.nombre,
        sugerencia: `Usar ${mejorAlternativa.nombre} (ahorro ${formatCurrency(ahorro)})`,
        ahorroEstimado: ahorro,
      });
    }
  });
  
  return sugerencias.sort((a, b) => b.ahorroEstimado - a.ahorroEstimado);
}
