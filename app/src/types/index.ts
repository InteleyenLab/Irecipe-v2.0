// ============================================
// iRecipe PRO - Tipos de Datos
// ============================================

// Unidades de medida
export type UnidadPeso = 'kg' | 'g' | 'lb' | 'oz';
export type UnidadVolumen = 'l' | 'ml' | 'taza' | 'cda' | 'cdta';
export type UnidadConteo = 'pza' | 'unidad' | 'paquete';
export type UnidadOtro = 'manojo' | 'rama' | 'rebanada';
export type UnidadMedida = UnidadPeso | UnidadVolumen | UnidadConteo | UnidadOtro;

// Categorías
export type CategoriaReceta = 
  | 'pastel' | 'torta' | 'galletas' | 'helado' | 'mousse' 
  | 'flan' | 'pay' | 'brownie' | 'cheesecake' | 'cupcake' 
  | 'pastelillo' | 'gelatina' | 'pudin' | 'profiteroles' | 'macarons' | 'otro';

export type NivelDificultad = 'facil' | 'intermedio' | 'dificil' | 'profesional';

export type CategoriaInsumo = 
  | 'harinas' | 'azucares' | 'lacteos' | 'huevos' | 'grasas' 
  | 'chocolates' | 'frutas' | 'esencias' | 'colorantes' | 'decoracion' 
  | 'empaque' | 'otro';

// Estados
export type EstadoPedido = 'cotizacion' | 'confirmado' | 'en_produccion' | 'listo' | 'entregado' | 'cancelado';

// ============================================
// Entidades Principales
// ============================================

export type ViewMode = 'list' | 'grid-md' | 'grid-lg';

export interface Insumo {
  id: string;
  nombre: string;
  categoria: CategoriaInsumo;
  unidad: UnidadMedida;
  precio: number; // costo_bruto_total - Lo que pagó por la pieza entera
  contenidoNeto: number; // peso_bruto - Peso total comprado
  unidadContenido: UnidadMedida;
  rendimiento: number; // Porcentaje (0-100) - (peso_neto / peso_bruto) * 100
  pesoNeto?: number; // Peso aprovechable tras limpieza (opcional, si diferente a contenidoNeto)
  factorRendimiento?: number; // peso_bruto / peso_neto (calculado automáticamente)
  costoKgNeto?: number; // Costo del kilogramo neto (calculado automáticamente)
  stock: number;
  stockMinimo: number;
  stockMaximo?: number;
  proveedorId?: string;
  fechaVencimiento?: string;
  lote?: string;
  notas?: string;
  fechaCreacion: string;
  fechaActualizacion: string;
  historialPrecios: HistorialPrecio[];
  // Información nutricional por 100g/ml
  infoNutricional?: InfoNutricional;
  alergenos: Alergeno[];
}

export interface HistorialPrecio {
  fecha: string;
  precio: number;
  proveedorId?: string;
}

export interface InfoNutricional {
  porcion: number;
  unidadPorcion: UnidadMedida;
  calorias: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  grasasSaturadas?: number;
  azucares?: number;
  fibra?: number;
  sodio?: number;
}

export type Alergeno = 
  | 'gluten' | 'lactosa' | 'huevo' | 'soya' | 'nueces' 
  | 'mani' | 'mariscos' | 'sesamo' | 'sulfitos' | 'mostaza';

export interface Receta {
  id: string;
  nombre: string;
  descripcion?: string;
  categoria: CategoriaReceta;
  nivelDificultad: NivelDificultad;
  tiempoPreparacion: number; // minutos
  tiempoCoccion: number; // minutos
  tiempoTotal: number; // minutos
  porciones: number;
  porcionesOriginales: number;
  imagen?: string;
  ingredientes: IngredienteReceta[];
  instrucciones: string[];
  notas?: string;
  tags: string[];
  costoTotal: number;
  costoPorPorcion: number;
  precioSugerido: number;
  margenGanancia: number;
  esFavorita: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
  version: number;
  versionesAnteriores?: Receta[];
  // Información nutricional calculada
  infoNutricionalTotal?: InfoNutricional;
  infoNutricionalPorPorcion?: InfoNutricional;
  alergenos: Alergeno[];
}

export interface IngredienteReceta {
  id: string;
  insumoId: string;
  insumo: Insumo;
  cantidad: number;
  unidad: UnidadMedida;
  cantidadOriginal: number;
  unidadOriginal: UnidadMedida;
  costo: number;
  notas?: string;
  opcional: boolean;
}

export interface Cliente {
  id: string;
  nombre: string;
  apellido?: string;
  email?: string;
  telefono: string;
  direccion?: string;
  fechaNacimiento?: string;
  notas?: string;
  alergias: Alergeno[];
  preferencias: string[];
  esVip: boolean;
  fechaRegistro: string;
  fechaUltimoPedido?: string;
  totalPedidos: number;
  totalGastado: number;
  pedidos: string[]; // IDs de pedidos
}

export interface Pedido {
  id: string;
  clienteId: string;
  cliente: Cliente;
  items: ItemPedido[];
  estado: EstadoPedido;
  fechaPedido: string;
  fechaEntrega?: string;
  fechaEntregaReal?: string;
  subtotal: number;
  descuento: number;
  impuestos: number;
  total: number;
  anticipo: number;
  saldo: number;
  metodoPago?: string;
  notas?: string;
  direccionEntrega?: string;
  costoProduccion: number;
  margenGanancia: number;
}

export interface ItemPedido {
  id: string;
  recetaId: string;
  receta: Receta;
  cantidad: number;
  porcionesPorUnidad: number;
  precioUnitario: number;
  subtotal: number;
  notas?: string;
}

export interface Proveedor {
  id: string;
  nombre: string;
  contacto?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  sitioWeb?: string;
  notas?: string;
  productos: ProductoProveedor[];
  rating: number;
  fechaRegistro: string;
  ultimaCompra?: string;
  activo: boolean;
}

export interface ProductoProveedor {
  insumoId: string;
  precio: number;
  unidad: UnidadMedida;
  tiempoEntrega?: number; // días
  cantidadMinima?: number;
  ultimaActualizacion: string;
}

export interface MovimientoInventario {
  id: string;
  insumoId: string;
  insumo: Insumo;
  tipo: 'entrada' | 'salida' | 'ajuste' | 'vencimiento';
  cantidad: number;
  unidad: UnidadMedida;
  motivo?: string;
  referencia?: string; // pedidoId, recetaId, etc.
  fecha: string;
  usuario?: string;
}

export interface EventoProduccion {
  id: string;
  titulo: string;
  recetaId?: string;
  receta?: Receta;
  cantidad: number;
  fechaInicio: string;
  fechaFin: string;
  estado: 'pendiente' | 'en_progreso' | 'completado' | 'cancelado';
  notas?: string;
  pedidoId?: string;
}

export interface Configuracion {
  id: string;
  nombreNegocio: string;
  logo?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  nit?: string;
  moneda: string;
  simboloMoneda: string;
  unidadPesoDefault: UnidadPeso;
  unidadVolumenDefault: UnidadVolumen;
  margenGananciaDefault: number;
  salarioMensual: number;
  costosServiciosMensual: number;
  horasTrabajoDia: number;
  diasTrabajoSemana: number;
  tema: 'claro' | 'oscuro' | 'sistema';
  colorPrimario: string;
  notificaciones: boolean;
  backupAutomatico: boolean;
  frecuenciaBackup: 'diario' | 'semanal' | 'mensual';
  ultimoRespaldo?: string;
}

export interface Etiqueta {
  id: string;
  nombre: string;
  plantilla: 'basica' | 'nutricional' | 'completa' | 'minimal';
  recetaId?: string;
  contenido: {
    nombreProducto: string;
    ingredientes: string;
    alergenos: Alergeno[];
    infoNutricional?: InfoNutricional;
    pesoNeto?: number;
    fechaElaboracion?: string;
    fechaVencimiento?: string;
    lote?: string;
    precio?: number;
    codigoBarras?: string;
    qrData?: string;
  };
  diseno: {
    ancho: number;
    alto: number;
    orientacion: 'vertical' | 'horizontal';
    colorFondo?: string;
    colorTexto?: string;
    logo?: string;
  };
}

// ============================================
// Tipos para Dashboard y Análisis
// ============================================

export interface MetricasDashboard {
  totalRecetas: number;
  totalInsumos: number;
  totalClientes: number;
  pedidosMes: number;
  ventasMes: number;
  costosMes: number;
  margenPromedio: number;
  recetasPopulares: RecetaPopular[];
  tendenciaCostos: DatoTendencia[];
  ventasPorCategoria: DatoCategoria[];
  alertasInventario: AlertaInventario[];
  pedidosPendientes: number;
}

export interface RecetaPopular {
  recetaId: string;
  nombre: string;
  cantidadPedidos: number;
  totalVentas: number;
}

export interface DatoTendencia {
  fecha: string;
  valor: number;
  etiqueta?: string;
}

export interface DatoCategoria {
  categoria: string;
  valor: number;
  color?: string;
}

export interface AlertaInventario {
  insumoId: string;
  nombre: string;
  stockActual: number;
  stockMinimo: number;
  tipo: 'bajo' | 'critico' | 'vencimiento';
  mensaje: string;
}

export interface ComparacionProveedor {
  insumoId: string;
  nombreInsumo: string;
  proveedores: {
    proveedorId: string;
    nombre: string;
    precio: number;
    ultimaActualizacion: string;
    rating: number;
  }[];
  mejorPrecio: string;
  mejorCalidad: string;
}

// ============================================
// Tipos para Exportación
// ============================================

export interface OpcionesExportacion {
  formato: 'pdf' | 'xlsx' | 'csv' | 'json';
  incluirEncabezados?: boolean;
  filtros?: Record<string, unknown>;
  fechaDesde?: string;
  fechaHasta?: string;
}

// ============================================
// Tipos de UI
// ============================================

export type VistaActual = 
  | 'dashboard' | 'insumos' | 'recetas' | 'costos' | 'produccion' 
  | 'clientes' | 'pedidos' | 'proveedores' | 'etiquetas' | 'configuracion';

export interface FiltroTabla {
  columna: string;
  valor: string;
  operador: 'contiene' | 'igual' | 'mayor' | 'menor' | 'entre';
}

export interface OrdenamientoTabla {
  columna: string;
  direccion: 'asc' | 'desc';
}
