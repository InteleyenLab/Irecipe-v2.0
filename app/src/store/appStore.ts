// ============================================
// iRecipe PRO - Store Global (Zustand)
// ============================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  Insumo, Receta, Cliente, Pedido, Proveedor, 
  EventoProduccion, Configuracion, VistaActual, MetricasDashboard, Etiqueta, ViewMode 
} from '@/types';
import { db } from '@/lib/db';
import { APP_STORAGE_KEY, createDefaultConfiguracion, sanitizeConfiguracion } from '@/lib/appDefaults';

// ============================================
// Estado del Store
// ============================================

interface AppState {
  // Datos
  insumos: Insumo[];
  recetas: Receta[];
  clientes: Cliente[];
  pedidos: Pedido[];
  proveedores: Proveedor[];
  eventosProduccion: EventoProduccion[];
  etiquetas: Etiqueta[];
  configuracion: Configuracion | null;
  
  // UI State
  vistaActual: VistaActual;
  sidebarOpen: boolean;
  isLoading: boolean;
  notificaciones: Notificacion[];
  
  // Dashboard
  metricas: MetricasDashboard | null;
  
  // Filtros y búsqueda
  busquedaGlobal: string;
  filtrosActivos: Record<string, unknown>;
  vistasModulos: Record<string, ViewMode>;
}

interface Notificacion {
  id: string;
  tipo: 'info' | 'success' | 'warning' | 'error';
  titulo: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
}

// ============================================
// Acciones del Store
// ============================================

interface AppActions {
  // Carga inicial
  inicializar: () => Promise<void>;
  cargarDatos: () => Promise<void>;
  
  // Insumos
  setInsumos: (insumos: Insumo[]) => void;
  addInsumo: (insumo: Insumo) => Promise<void>;
  updateInsumo: (insumo: Insumo) => Promise<void>;
  deleteInsumo: (id: string) => Promise<void>;
  
  // Recetas
  setRecetas: (recetas: Receta[]) => void;
  addReceta: (receta: Receta) => Promise<void>;
  updateReceta: (receta: Receta) => Promise<void>;
  deleteReceta: (id: string) => Promise<void>;
  
  // Clientes
  setClientes: (clientes: Cliente[]) => void;
  addCliente: (cliente: Cliente) => Promise<void>;
  updateCliente: (cliente: Cliente) => Promise<void>;
  deleteCliente: (id: string) => Promise<void>;
  
  // Pedidos
  setPedidos: (pedidos: Pedido[]) => void;
  addPedido: (pedido: Pedido) => Promise<void>;
  updatePedido: (pedido: Pedido) => Promise<void>;
  deletePedido: (id: string) => Promise<void>;
  
  // Proveedores
  setProveedores: (proveedores: Proveedor[]) => void;
  addProveedor: (proveedor: Proveedor) => Promise<void>;
  updateProveedor: (proveedor: Proveedor) => Promise<void>;
  deleteProveedor: (id: string) => Promise<void>;
  
  // Producción
  setEventosProduccion: (eventos: EventoProduccion[]) => void;
  addEventoProduccion: (evento: EventoProduccion) => Promise<void>;
  updateEventoProduccion: (evento: EventoProduccion) => Promise<void>;
  deleteEventoProduccion: (id: string) => Promise<void>;
  
  // Etiquetas
  setEtiquetas: (etiquetas: Etiqueta[]) => void;
  addEtiqueta: (etiqueta: Etiqueta) => Promise<void>;
  updateEtiqueta: (etiqueta: Etiqueta) => Promise<void>;
  deleteEtiqueta: (id: string) => Promise<void>;
  
  // Configuración
  setConfiguracion: (config: Configuracion) => void;
  updateConfiguracion: (config: Partial<Configuracion>) => Promise<void>;
  
  // UI
  setVistaActual: (vista: VistaActual) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setBusquedaGlobal: (busqueda: string) => void;
  setFiltrosActivos: (filtros: Record<string, unknown>) => void;
  setModuloViewMode: (modulo: string, mode: ViewMode) => void;
  
  // Notificaciones
  addNotificacion: (notificacion: Omit<Notificacion, 'id' | 'fecha' | 'leida'>) => void;
  markNotificacionLeida: (id: string) => void;
  clearNotificaciones: () => void;
  
  // Métricas
  calcularMetricas: () => Promise<void>;
  
  // Backup/Restore
  exportData: () => Promise<Record<string, unknown[]>>;
  importData: (data: Record<string, unknown[]>) => Promise<{ success: boolean; error?: string }>;
  resetData: () => Promise<void>;
}

// ============================================
// Store
// ============================================

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set, get) => ({
      // Estado inicial
      insumos: [],
      recetas: [],
      clientes: [],
      pedidos: [],
      proveedores: [],
      eventosProduccion: [],
      etiquetas: [],
      configuracion: createDefaultConfiguracion(),
      vistaActual: 'dashboard',
      sidebarOpen: true,
      isLoading: false,
      notificaciones: [],
      metricas: null,
      busquedaGlobal: '',
      filtrosActivos: {},
      vistasModulos: {
        insumos: 'list',
        recetas: 'list',
        clientes: 'list',
        pedidos: 'list',
        proveedores: 'list',
        produccion: 'list',
      },

      // ============================================
      // Inicialización
      // ============================================
      
      inicializar: async () => {
        await db.init();
        await db.ensureConfiguracion();
        await get().cargarDatos();
        await get().calcularMetricas();
      },

      cargarDatos: async () => {
        set({ isLoading: true });
        try {
          const [insumos, recetas, clientes, pedidos, proveedores, eventosProduccion, etiquetas, configuracion] = 
            await Promise.all([
              db.getInsumos(),
              db.getRecetas(),
              db.getClientes(),
              db.getPedidos(),
              db.getProveedores(),
              db.getEventosProduccion(),
              db.getEtiquetas(),
              db.getConfiguracion(),
            ]);

          const configuracionSegura = configuracion ? sanitizeConfiguracion(configuracion) : createDefaultConfiguracion();
          
          set({ 
            insumos, 
            recetas, 
            clientes, 
            pedidos, 
            proveedores, 
            eventosProduccion, 
            etiquetas,
            configuracion: configuracionSegura,
            isLoading: false 
          });
        } catch (error) {
          console.error('Error cargando datos:', error);
          set({ isLoading: false });
        }
      },

      // ============================================
      // Insumos
      // ============================================
      
      setInsumos: (insumos) => set({ insumos }),
      
      addInsumo: async (insumo) => {
        await db.addInsumo(insumo);
        set((state) => ({ insumos: [...state.insumos, insumo] }));
        get().addNotificacion({
          tipo: 'success',
          titulo: 'Insumo agregado',
          mensaje: `${insumo.nombre} ha sido agregado correctamente`,
        });
      },
      
      updateInsumo: async (insumo) => {
        await db.updateInsumo(insumo);
        set((state) => ({
          insumos: state.insumos.map((i) => (i.id === insumo.id ? insumo : i)),
        }));
      },
      
      deleteInsumo: async (id) => {
        await db.deleteInsumo(id);
        set((state) => ({
          insumos: state.insumos.filter((i) => i.id !== id),
        }));
        get().addNotificacion({
          tipo: 'info',
          titulo: 'Insumo eliminado',
          mensaje: 'El insumo ha sido eliminado correctamente',
        });
      },

      // ============================================
      // Recetas
      // ============================================
      
      setRecetas: (recetas) => set({ recetas }),
      
      addReceta: async (receta) => {
        await db.addReceta(receta);
        set((state) => ({ recetas: [...state.recetas, receta] }));
        get().addNotificacion({
          tipo: 'success',
          titulo: 'Receta creada',
          mensaje: `${receta.nombre} ha sido creada correctamente`,
        });
      },
      
      updateReceta: async (receta) => {
        await db.updateReceta(receta);
        set((state) => ({
          recetas: state.recetas.map((r) => (r.id === receta.id ? receta : r)),
        }));
      },
      
      deleteReceta: async (id) => {
        await db.deleteReceta(id);
        set((state) => ({
          recetas: state.recetas.filter((r) => r.id !== id),
        }));
        get().addNotificacion({
          tipo: 'info',
          titulo: 'Receta eliminada',
          mensaje: 'La receta ha sido eliminada correctamente',
        });
      },

      // ============================================
      // Clientes
      // ============================================
      
      setClientes: (clientes) => set({ clientes }),
      
      addCliente: async (cliente) => {
        await db.addCliente(cliente);
        set((state) => ({ clientes: [...state.clientes, cliente] }));
        get().addNotificacion({
          tipo: 'success',
          titulo: 'Cliente agregado',
          mensaje: `${cliente.nombre} ha sido agregado correctamente`,
        });
      },
      
      updateCliente: async (cliente) => {
        await db.updateCliente(cliente);
        set((state) => ({
          clientes: state.clientes.map((c) => (c.id === cliente.id ? cliente : c)),
        }));
      },
      
      deleteCliente: async (id) => {
        await db.deleteCliente(id);
        set((state) => ({
          clientes: state.clientes.filter((c) => c.id !== id),
        }));
      },

      // ============================================
      // Pedidos
      // ============================================
      
      setPedidos: (pedidos) => set({ pedidos }),
      
      addPedido: async (pedido) => {
        await db.addPedido(pedido);
        set((state) => ({ pedidos: [...state.pedidos, pedido] }));
        get().addNotificacion({
          tipo: 'success',
          titulo: 'Pedido creado',
          mensaje: `Pedido #${pedido.id.slice(-6)} ha sido creado correctamente`,
        });
      },
      
      updatePedido: async (pedido) => {
        await db.updatePedido(pedido);
        set((state) => ({
          pedidos: state.pedidos.map((p) => (p.id === pedido.id ? pedido : p)),
        }));
      },
      
      deletePedido: async (id) => {
        await db.deletePedido(id);
        set((state) => ({
          pedidos: state.pedidos.filter((p) => p.id !== id),
        }));
      },

      // ============================================
      // Proveedores
      // ============================================
      
      setProveedores: (proveedores) => set({ proveedores }),
      
      addProveedor: async (proveedor) => {
        await db.addProveedor(proveedor);
        set((state) => ({ proveedores: [...state.proveedores, proveedor] }));
        get().addNotificacion({
          tipo: 'success',
          titulo: 'Proveedor agregado',
          mensaje: `${proveedor.nombre} ha sido agregado correctamente`,
        });
      },
      
      updateProveedor: async (proveedor) => {
        await db.updateProveedor(proveedor);
        set((state) => ({
          proveedores: state.proveedores.map((p) => (p.id === proveedor.id ? proveedor : p)),
        }));
      },
      
      deleteProveedor: async (id) => {
        await db.deleteProveedor(id);
        set((state) => ({
          proveedores: state.proveedores.filter((p) => p.id !== id),
        }));
      },

      // ============================================
      // Producción
      // ============================================
      
      setEventosProduccion: (eventos) => set({ eventosProduccion: eventos }),
      
      addEventoProduccion: async (evento) => {
        await db.addEventoProduccion(evento);
        set((state) => ({ eventosProduccion: [...state.eventosProduccion, evento] }));
        get().addNotificacion({
          tipo: 'success',
          titulo: 'Evento programado',
          mensaje: `${evento.titulo} ha sido programado correctamente`,
        });
      },
      
      updateEventoProduccion: async (evento) => {
        await db.updateEventoProduccion(evento);
        set((state) => ({
          eventosProduccion: state.eventosProduccion.map((e) => 
            (e.id === evento.id ? evento : e)
          ),
        }));
      },
      
      deleteEventoProduccion: async (id) => {
        await db.deleteEventoProduccion(id);
        set((state) => ({
          eventosProduccion: state.eventosProduccion.filter((e) => e.id !== id),
        }));
      },

      // ============================================
      // Etiquetas
      // ============================================
      
      setEtiquetas: (etiquetas) => set({ etiquetas }),
      
      addEtiqueta: async (etiqueta) => {
        await db.addEtiqueta(etiqueta);
        set((state) => ({ etiquetas: [...state.etiquetas, etiqueta] }));
        get().addNotificacion({
          tipo: 'success',
          titulo: 'Etiqueta creada',
          mensaje: `${etiqueta.nombre} ha sido creada correctamente`,
        });
      },
      
      updateEtiqueta: async (etiqueta) => {
        await db.updateEtiqueta(etiqueta);
        set((state) => ({
          etiquetas: state.etiquetas.map((e) => (e.id === etiqueta.id ? etiqueta : e)),
        }));
      },
      
      deleteEtiqueta: async (id) => {
        await db.deleteEtiqueta(id);
        set((state) => ({
          etiquetas: state.etiquetas.filter((e) => e.id !== id),
        }));
        get().addNotificacion({
          tipo: 'info',
          titulo: 'Etiqueta eliminada',
          mensaje: 'La etiqueta ha sido eliminada correctamente',
        });
      },

      // ============================================
      // Configuración
      // ============================================
      
      setConfiguracion: (configuracion) => set({ configuracion }),
      
      updateConfiguracion: async (config) => {
        const current = get().configuracion ?? createDefaultConfiguracion();
        const updated = sanitizeConfiguracion({ ...current, ...config });
        await db.saveConfiguracion(updated);
        set({ configuracion: updated });
      },

      // ============================================
      // UI
      // ============================================
      
      setVistaActual: (vista) => set({ vistaActual: vista }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setBusquedaGlobal: (busqueda) => set({ busquedaGlobal: busqueda }),
      setFiltrosActivos: (filtros) => set({ filtrosActivos: filtros }),
      
      setModuloViewMode: (modulo, mode) => set((state) => ({
        vistasModulos: { ...state.vistasModulos, [modulo]: mode }
      })),

      // ============================================
      // Notificaciones
      // ============================================
      
      addNotificacion: (notificacion) => {
        const nueva: Notificacion = {
          ...notificacion,
          id: crypto.randomUUID(),
          fecha: new Date().toISOString(),
          leida: false,
        };
        set((state) => ({
          notificaciones: [nueva, ...state.notificaciones].slice(0, 50),
        }));
      },
      
      markNotificacionLeida: (id) => {
        set((state) => ({
          notificaciones: state.notificaciones.map((n) =>
            n.id === id ? { ...n, leida: true } : n
          ),
        }));
      },
      
      clearNotificaciones: () => set({ notificaciones: [] }),

      // ============================================
      // Métricas
      // ============================================
      
      calcularMetricas: async () => {
        const { insumos, recetas, clientes, pedidos } = get();
        
        const ahora = new Date();
        const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
        
        // Pedidos del mes
        const pedidosMes = pedidos.filter(p => 
          new Date(p.fechaPedido) >= inicioMes
        );
        
        // Ventas del mes
        const ventasMes = pedidosMes.reduce((sum, p) => sum + p.total, 0);
        
        // Costos del mes
        const costosMes = pedidosMes.reduce((sum, p) => sum + p.costoProduccion, 0);
        
        // Margen promedio
        const margenPromedio = pedidosMes.length > 0
          ? pedidosMes.reduce((sum, p) => sum + p.margenGanancia, 0) / pedidosMes.length
          : 0;
        
        // Recetas populares
        const recetasCount: Record<string, { nombre: string; cantidad: number; ventas: number }> = {};
        pedidosMes.forEach(p => {
          p.items.forEach(item => {
            if (!recetasCount[item.recetaId]) {
              recetasCount[item.recetaId] = {
                nombre: item.receta.nombre,
                cantidad: 0,
                ventas: 0,
              };
            }
            recetasCount[item.recetaId].cantidad += item.cantidad;
            recetasCount[item.recetaId].ventas += item.subtotal;
          });
        });
        
        const recetasPopulares = Object.entries(recetasCount)
          .map(([recetaId, data]) => ({
            recetaId,
            nombre: data.nombre,
            cantidadPedidos: data.cantidad,
            totalVentas: data.ventas,
          }))
          .sort((a, b) => b.cantidadPedidos - a.cantidadPedidos)
          .slice(0, 5);
        
        // Alertas de inventario
        const alertasInventario = insumos
          .filter(i => i.stock <= i.stockMinimo)
          .map(i => ({
            insumoId: i.id,
            nombre: i.nombre,
            stockActual: i.stock,
            stockMinimo: i.stockMinimo,
            tipo: (i.stock <= i.stockMinimo * 0.5 ? 'critico' : 'bajo') as 'critico' | 'bajo',
            mensaje: `Stock de ${i.nombre} está bajo (${i.stock} ${i.unidad})`,
          }));
        
        // Pedidos pendientes
        const pedidosPendientes = pedidos.filter(p => 
          p.estado === 'confirmado' || p.estado === 'en_produccion'
        ).length;
        
        set({
          metricas: {
            totalRecetas: recetas.length,
            totalInsumos: insumos.length,
            totalClientes: clientes.length,
            pedidosMes: pedidosMes.length,
            ventasMes,
            costosMes,
            margenPromedio,
            recetasPopulares,
            tendenciaCostos: [],
            ventasPorCategoria: [],
            alertasInventario,
            pedidosPendientes,
          },
        });
      },

      // ============================================
      // Backup/Restore
      // ============================================
      
      exportData: async () => {
        const ultimoRespaldo = new Date().toISOString();
        await get().updateConfiguracion({ ultimoRespaldo });
        return db.exportAll();
      },
      
      importData: async (data) => {
        const validation = db.validateBackup(data);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }

        try {
          await db.importAll(data);
          await get().cargarDatos();
          await get().calcularMetricas();
          get().addNotificacion({
            tipo: 'success',
            titulo: 'Datos importados',
            mensaje: 'Los datos han sido importados correctamente',
          });
          return { success: true };
        } catch (err) {
          console.error('Error durante la importación:', err);
          return { success: false, error: 'Ocurrió un error inesperado al importar los datos' };
        }
      },

      resetData: async () => {
        set({ isLoading: true });

        try {
          await db.clearAllData();
          const configuracion = await db.ensureConfiguracion();

          set({
            insumos: [],
            recetas: [],
            clientes: [],
            pedidos: [],
            proveedores: [],
            eventosProduccion: [],
            etiquetas: [],
            configuracion,
            metricas: null,
            isLoading: false,
            busquedaGlobal: '',
            filtrosActivos: {},
            vistaActual: 'dashboard',
            notificaciones: [],
          });

          await get().calcularMetricas();
        } catch (error) {
          console.error('Error reiniciando datos:', error);
          set({ isLoading: false });
          throw error;
        }
      },
    }),
    {
      name: APP_STORAGE_KEY,
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        vistaActual: state.vistaActual,
      }),
    }
  )
);
