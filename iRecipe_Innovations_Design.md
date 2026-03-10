# iRecipe PRO - Documento de Diseño e Innovaciones

## Resumen Ejecutivo

iRecipe PRO es la evolución web de la aplicación de escritorio iRecipe V1.0, transformada en una plataforma completa de gestión de repostería profesional con tecnologías modernas e innovaciones impulsadas por inteligencia artificial.

---

## Innovaciones Principales

### 1. Dashboard Analítico Inteligente
- **KPIs en tiempo real**: Costos totales, recetas más rentables, margen promedio
- **Gráficos interactivos**: Tendencias de costos, comparativas mensuales, distribución por categorías
- **Alertas inteligentes**: Ingredientes con poco stock, recetas con margen bajo
- **Proyecciones**: Predicción de costos basada en histórico

### 2. IA para Sugerencias de Recetas
- **Recomendación basada en ingredientes**: Sugiere recetas según insumos disponibles
- **Sustitución inteligente**: Recomienda alternativas cuando falta un ingrediente
- **Optimización de costos**: Sugiere cambios para reducir costos manteniendo calidad
- **Tendencias de temporada**: Sugiere recetas según época del año

### 3. Gestión de Inventario Inteligente
- **Stock en tiempo real**: Seguimiento automático de consumo
- **Alertas de reposición**: Notificaciones cuando stock baja del mínimo
- **Cálculo de necesidades**: Predice necesidades según pedidos programados
- **Lotes y vencimientos**: Control de caducidad de ingredientes
- **Escaneo QR**: Registro rápido de entradas y salidas

### 4. Escalado Automático de Recetas
- **Cálculo proporcional inteligente**: Ajusta cantidades manteniendo proporciones exactas
- **Conversión de unidades automática**: Kg↔Lb↔Oz, Lt↔Ml↔Tazas
- **Ajuste por porciones**: Calcula para cualquier número de porciones
- **Optimización de moldes**: Sugiere moldes según cantidad de masa

### 5. Análisis Predictivo de Costos
- **Proyección de inflación**: Ajusta precios según tendencias de mercado
- **Simulador de escenarios**: "Qué pasa si" el precio sube X%
- **Comparación histórica**: Evolución de costos en el tiempo
- **Alertas de variación**: Notifica cuando un insumo sube de precio

### 6. Planificador de Producción
- **Calendario interactivo**: Arrastra recetas a fechas específicas
- **Cálculo de necesidades**: Lista de compras automática por período
- **Optimización de tiempos**: Sugiere orden de preparación eficiente
- **Gestión de pedidos**: Vincula pedidos a fechas de producción
- **Recordatorios**: Alertas de preparación con anticipación

### 7. Gestión de Clientes y Pedidos
- **Base de datos de clientes**: Historial de pedidos y preferencias
- **Sistema de pedidos**: Desde cotización hasta entrega
- **Seguimiento de estados**: Pendiente, en producción, listo, entregado
- **Facturación**: Generación de facturas y recibos
- **Estadísticas por cliente**: Productos favoritos, frecuencia de compra

### 8. Generador de Etiquetas Profesionales
- **Diseños personalizables**: Múltiples plantillas profesionales
- **Códigos QR**: Escaneo para información nutricional y alérgenos
- **Información obligatoria**: Ingredientes, alérgenos, valor nutricional
- **Etiquetas de precio**: Con código de barras
- **Exportación PDF**: Imprimir múltiples etiquetas

### 9. Comparador de Proveedores
- **Base de proveedores**: Contactos y condiciones comerciales
- **Comparación de precios**: Mismo producto, diferentes proveedores
- **Historial de compras**: Mejores precios históricos
- **Evaluación de calidad**: Rating de proveedores
- **Sugerencia de compra**: Mejor opción según precio/calidad

### 10. Calculadora Nutricional Completa
- **Base de datos nutricional**: USDA + datos personalizados
- **Cálculo automático**: Por porción y por receta completa
- **Información de alérgenos**: Destaca ingredientes problemáticos
- **Etiquetas nutricionales**: Formato regulado por país
- **Filtros dietéticos**: Vegano, keto, sin gluten, bajo en azúcar

### 11. Exportación Multi-Formato
- **PDF**: Reportes profesionales con gráficos
- **Excel**: Datos para análisis en spreadsheet
- **CSV**: Importación a otros sistemas
- **JSON**: Backup y sincronización
- **Imágenes**: Exportar etiquetas y gráficos

### 12. Personalización Avanzada
- **Modo oscuro/claro**: Adaptable a preferencia del usuario
- **Temas de color**: Paletas personalizables
- **Configuración regional**: Moneda, unidades, formato de fecha
- **Atajos de teclado**: Productividad mejorada
- **Vistas personalizables**: Dashboard configurable

---

## Arquitectura Técnica

### Stack Tecnológico
- **Frontend**: React 18 + TypeScript + Vite
- **Estilos**: Tailwind CSS + shadcn/ui
- **Estado**: Zustand para estado global
- **Base de datos**: IndexedDB (local) + localStorage (config)
- **Gráficos**: Recharts
- **Exportación**: jsPDF, xlsx, html2canvas
- **QR**: qrcode.react
- **Calendario**: react-big-calendar
- **Arrastrar y soltar**: @dnd-kit

### Estructura de Datos

#### Entidades Principales:
1. **Insumo** (Ingrediente)
2. **Receta** (Con ingredientes y cantidades)
3. **Cliente**
4. **Pedido** (Con items de recetas)
5. **Proveedor**
6. **MovimientoInventario**
7. **Configuracion**

### Flujo de Datos
```
Usuario → UI → Zustand Store → IndexedDB
                ↓
         Exportadores (PDF, Excel, CSV)
                ↓
         Generadores (QR, Etiquetas)
```

---

## Diseño de Interfaz

### Paleta de Colores
- **Primario**: #FF6B6B (Coral - energía repostera)
- **Secundario**: #4ECDC4 (Turquesa - frescura)
- **Acento**: #FFE66D (Amarillo - creatividad)
- **Fondo claro**: #FAFAFA
- **Fondo oscuro**: #1A1A2E
- **Texto**: #2D3436 / #FFFFFF

### Tipografía
- **Títulos**: Poppins (600, 700)
- **Cuerpo**: Inter (400, 500)
- **Números**: JetBrains Mono (tablas, costos)

### Layout
- **Sidebar navegación**: Iconos + texto
- **Header**: Búsqueda global, notificaciones, perfil
- **Main content**: Área de trabajo principal
- **Footer**: Atajos de teclado, versión

### Componentes Clave
1. **DataTable**: Tablas avanzadas con ordenamiento, filtros, paginación
2. **MetricCard**: Tarjetas de KPI con tendencias
3. **ChartContainer**: Contenedor de gráficos responsive
4. **RecipeCard**: Tarjeta visual de receta
5. **IngredientSelector**: Selector inteligente con autocompletado
6. **CostCalculator**: Calculadora de costos en tiempo real
7. **CalendarView**: Calendario de producción
8. **LabelDesigner**: Editor visual de etiquetas

---

## Funcionalidades por Módulo

### Módulo 1: Dashboard
- Resumen financiero del mes
- Recetas más populares
- Alertas de inventario
- Gráfico de tendencias de costos
- Accesos rápidos

### Módulo 2: Insumos (Tabla de Precios)
- CRUD completo de insumos
- Categorización
- Historial de precios
- Stock mínimo/máximo
- Alertas de vencimiento
- Importación masiva (CSV)

### Módulo 3: Recetas
- CRUD de recetas
- Editor de ingredientes
- Escalado automático
- Vista previa de costos
- Modo "cocina" (paso a paso)
- Compartir receta (link/QR)
- Versionado de recetas

### Módulo 4: Costos
- Cálculo detallado por receta
- Comparación de márgenes
- Simulador de precios
- Reportes de rentabilidad
- Sugerencias de optimización

### Módulo 5: Producción
- Calendario semanal/mensual
- Programación de lotes
- Lista de compras automática
- Checklist de preparación
- Tiempos estimados vs reales

### Módulo 6: Clientes
- Directorio de clientes
- Historial de pedidos
- Preferencias y alergias
- Estadísticas de compra
- Segmentación

### Módulo 7: Pedidos
- Creación de pedidos
- Seguimiento de estados
- Cotizaciones
- Confirmaciones
- Entregas

### Módulo 8: Proveedores
- Directorio de proveedores
- Comparación de precios
- Órdenes de compra
- Historial
- Evaluaciones

### Módulo 9: Etiquetas
- Editor visual
- Plantillas predefinidas
- Códigos QR
- Información nutricional
- Alérgenos destacados
- Exportación para impresión

### Módulo 10: Configuración
- Perfil de negocio
- Preferencias de aplicación
- Unidades y moneda
- Gestión de usuarios
- Backup/Restore
- Integraciones

---

## Experiencia de Usuario

### Onboarding
1. Pantalla de bienvenida con valor proposición
2. Configuración inicial rápida
3. Tutorial interactivo de primer uso
4. Sugerencias de primeras recetas

### Flujos Principales

**Flujo 1: Crear Receta (Optimizado)**
1. Click en "Nueva Receta"
2. Ingresar nombre y categoría
3. Agregar ingredientes (búsqueda inteligente)
4. Definir cantidades (con conversión automática)
5. Ver costo calculado en tiempo real
6. Guardar y opción de crear etiqueta

**Flujo 2: Planificar Producción**
1. Abrir calendario
2. Seleccionar fecha
3. Agregar recetas al día
4. Definir cantidades
5. Generar lista de compras
6. Exportar/Imprimir plan

**Flujo 3: Registrar Pedido**
1. Seleccionar cliente (o crear nuevo)
2. Agregar items (recetas + cantidad)
3. Sistema calcula precio automáticamente
4. Definir fecha de entrega
5. Generar cotización/factura
6. Enviar al cliente

---

## Roadmap de Desarrollo

### Fase 1: Fundación (Core)
- Dashboard básico
- Gestión de insumos
- Gestión de recetas
- Cálculo de costos

### Fase 2: Productividad
- Escalado automático
- Exportación PDF/Excel
- Etiquetas básicas
- Modo oscuro

### Fase 3: Inteligencia
- Análisis predictivo
- Sugerencias IA
- Inventario inteligente
- Comparador de proveedores

### Fase 4: Negocio Completo
- Gestión de clientes
- Sistema de pedidos
- Planificador de producción
- Calculadora nutricional

---

## Métricas de Éxito

- Tiempo para crear receta: < 2 minutos
- Precisión de cálculos: 100%
- Satisfacción del usuario: > 4.5/5
- Reducción de tiempo administrativo: 70%
- Mejora en rentabilidad: +15%

---

*Documento creado: 2026-03-10*
*Versión: 2.0 PRO*
