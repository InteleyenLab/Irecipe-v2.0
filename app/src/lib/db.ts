// ============================================
// iRecipe PRO - Base de Datos IndexedDB
// ============================================

import type { 
  Insumo, Receta, Cliente, Pedido, Proveedor, 
  MovimientoInventario, EventoProduccion, Configuracion, Etiqueta 
} from '@/types';

const DB_NAME = 'iRecipePRO';
const DB_VERSION = 1;

export class Database {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Store de Insumos
        if (!db.objectStoreNames.contains('insumos')) {
          const insumosStore = db.createObjectStore('insumos', { keyPath: 'id' });
          insumosStore.createIndex('nombre', 'nombre', { unique: false });
          insumosStore.createIndex('categoria', 'categoria', { unique: false });
          insumosStore.createIndex('stock', 'stock', { unique: false });
        }

        // Store de Recetas
        if (!db.objectStoreNames.contains('recetas')) {
          const recetasStore = db.createObjectStore('recetas', { keyPath: 'id' });
          recetasStore.createIndex('nombre', 'nombre', { unique: false });
          recetasStore.createIndex('categoria', 'categoria', { unique: false });
          recetasStore.createIndex('esFavorita', 'esFavorita', { unique: false });
        }

        // Store de Clientes
        if (!db.objectStoreNames.contains('clientes')) {
          const clientesStore = db.createObjectStore('clientes', { keyPath: 'id' });
          clientesStore.createIndex('nombre', 'nombre', { unique: false });
          clientesStore.createIndex('telefono', 'telefono', { unique: false });
          clientesStore.createIndex('esVip', 'esVip', { unique: false });
        }

        // Store de Pedidos
        if (!db.objectStoreNames.contains('pedidos')) {
          const pedidosStore = db.createObjectStore('pedidos', { keyPath: 'id' });
          pedidosStore.createIndex('clienteId', 'clienteId', { unique: false });
          pedidosStore.createIndex('estado', 'estado', { unique: false });
          pedidosStore.createIndex('fechaPedido', 'fechaPedido', { unique: false });
        }

        // Store de Proveedores
        if (!db.objectStoreNames.contains('proveedores')) {
          const proveedoresStore = db.createObjectStore('proveedores', { keyPath: 'id' });
          proveedoresStore.createIndex('nombre', 'nombre', { unique: false });
          proveedoresStore.createIndex('activo', 'activo', { unique: false });
        }

        // Store de Movimientos de Inventario
        if (!db.objectStoreNames.contains('movimientos')) {
          const movimientosStore = db.createObjectStore('movimientos', { keyPath: 'id' });
          movimientosStore.createIndex('insumoId', 'insumoId', { unique: false });
          movimientosStore.createIndex('tipo', 'tipo', { unique: false });
          movimientosStore.createIndex('fecha', 'fecha', { unique: false });
        }

        // Store de Eventos de Producción
        if (!db.objectStoreNames.contains('produccion')) {
          const produccionStore = db.createObjectStore('produccion', { keyPath: 'id' });
          produccionStore.createIndex('fechaInicio', 'fechaInicio', { unique: false });
          produccionStore.createIndex('estado', 'estado', { unique: false });
          produccionStore.createIndex('recetaId', 'recetaId', { unique: false });
        }

        // Store de Configuración
        if (!db.objectStoreNames.contains('configuracion')) {
          db.createObjectStore('configuracion', { keyPath: 'id' });
        }

        // Store de Etiquetas
        if (!db.objectStoreNames.contains('etiquetas')) {
          const etiquetasStore = db.createObjectStore('etiquetas', { keyPath: 'id' });
          etiquetasStore.createIndex('nombre', 'nombre', { unique: false });
          etiquetasStore.createIndex('recetaId', 'recetaId', { unique: false });
        }
      };
    });
  }

  // ============================================
  // Métodos Genéricos CRUD
  // ============================================

  private async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    if (!this.db) await this.init();
    const transaction = this.db!.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    const store = await this.getStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getById<T>(storeName: string, id: string): Promise<T | undefined> {
    const store = await this.getStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async add<T extends { id: string }>(storeName: string, item: T): Promise<T> {
    const store = await this.getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(item);
      request.onsuccess = () => resolve(item);
      request.onerror = () => reject(request.error);
    });
  }

  async update<T extends { id: string }>(storeName: string, item: T): Promise<T> {
    const store = await this.getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(item);
      request.onsuccess = () => resolve(item);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName: string, id: string): Promise<void> {
    const store = await this.getStore(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getByIndex<T>(storeName: string, indexName: string, value: IDBValidKey): Promise<T[]> {
    const store = await this.getStore(storeName);
    const index = store.index(indexName);
    return new Promise((resolve, reject) => {
      const request = index.getAll(value);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // ============================================
  // Métodos Específicos
  // ============================================

  // Insumos
  async getInsumos(): Promise<Insumo[]> {
    return this.getAll<Insumo>('insumos');
  }

  async getInsumoById(id: string): Promise<Insumo | undefined> {
    return this.getById<Insumo>('insumos', id);
  }

  async addInsumo(insumo: Insumo): Promise<Insumo> {
    return this.add('insumos', insumo);
  }

  async updateInsumo(insumo: Insumo): Promise<Insumo> {
    return this.update('insumos', { ...insumo, fechaActualizacion: new Date().toISOString() });
  }

  async deleteInsumo(id: string): Promise<void> {
    return this.delete('insumos', id);
  }

  async getInsumosByCategoria(categoria: string): Promise<Insumo[]> {
    return this.getByIndex('insumos', 'categoria', categoria);
  }

  async getInsumosBajoStock(): Promise<Insumo[]> {
    const insumos = await this.getInsumos();
    return insumos.filter(i => i.stock <= i.stockMinimo);
  }

  // Recetas
  async getRecetas(): Promise<Receta[]> {
    return this.getAll<Receta>('recetas');
  }

  async getRecetaById(id: string): Promise<Receta | undefined> {
    return this.getById<Receta>('recetas', id);
  }

  async addReceta(receta: Receta): Promise<Receta> {
    return this.add('recetas', receta);
  }

  async updateReceta(receta: Receta): Promise<Receta> {
    return this.update('recetas', { ...receta, fechaActualizacion: new Date().toISOString() });
  }

  async deleteReceta(id: string): Promise<void> {
    return this.delete('recetas', id);
  }

  async getRecetasFavoritas(): Promise<Receta[]> {
    const store = await this.getStore('recetas');
    const index = store.index('esFavorita');
    return new Promise((resolve, reject) => {
      const request = index.getAll(1); // 1 = true en IndexedDB
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Clientes
  async getClientes(): Promise<Cliente[]> {
    return this.getAll<Cliente>('clientes');
  }

  async getClienteById(id: string): Promise<Cliente | undefined> {
    return this.getById<Cliente>('clientes', id);
  }

  async addCliente(cliente: Cliente): Promise<Cliente> {
    return this.add('clientes', cliente);
  }

  async updateCliente(cliente: Cliente): Promise<Cliente> {
    return this.update('clientes', cliente);
  }

  async deleteCliente(id: string): Promise<void> {
    return this.delete('clientes', id);
  }

  // Pedidos
  async getPedidos(): Promise<Pedido[]> {
    return this.getAll<Pedido>('pedidos');
  }

  async getPedidoById(id: string): Promise<Pedido | undefined> {
    return this.getById<Pedido>('pedidos', id);
  }

  async addPedido(pedido: Pedido): Promise<Pedido> {
    return this.add('pedidos', pedido);
  }

  async updatePedido(pedido: Pedido): Promise<Pedido> {
    return this.update('pedidos', pedido);
  }

  async deletePedido(id: string): Promise<void> {
    return this.delete('pedidos', id);
  }

  async getPedidosByEstado(estado: string): Promise<Pedido[]> {
    return this.getByIndex('pedidos', 'estado', estado);
  }

  async getPedidosByCliente(clienteId: string): Promise<Pedido[]> {
    return this.getByIndex('pedidos', 'clienteId', clienteId);
  }

  // Proveedores
  async getProveedores(): Promise<Proveedor[]> {
    return this.getAll<Proveedor>('proveedores');
  }

  async getProveedorById(id: string): Promise<Proveedor | undefined> {
    return this.getById<Proveedor>('proveedores', id);
  }

  async addProveedor(proveedor: Proveedor): Promise<Proveedor> {
    return this.add('proveedores', proveedor);
  }

  async updateProveedor(proveedor: Proveedor): Promise<Proveedor> {
    return this.update('proveedores', proveedor);
  }

  async deleteProveedor(id: string): Promise<void> {
    return this.delete('proveedores', id);
  }

  // Movimientos de Inventario
  async getMovimientos(): Promise<MovimientoInventario[]> {
    return this.getAll<MovimientoInventario>('movimientos');
  }

  async addMovimiento(movimiento: MovimientoInventario): Promise<MovimientoInventario> {
    return this.add('movimientos', movimiento);
  }

  async getMovimientosByInsumo(insumoId: string): Promise<MovimientoInventario[]> {
    return this.getByIndex('movimientos', 'insumoId', insumoId);
  }

  // Producción
  async getEventosProduccion(): Promise<EventoProduccion[]> {
    return this.getAll<EventoProduccion>('produccion');
  }

  async addEventoProduccion(evento: EventoProduccion): Promise<EventoProduccion> {
    return this.add('produccion', evento);
  }

  async updateEventoProduccion(evento: EventoProduccion): Promise<EventoProduccion> {
    return this.update('produccion', evento);
  }

  async deleteEventoProduccion(id: string): Promise<void> {
    return this.delete('produccion', id);
  }

  // Configuración
  async getConfiguracion(): Promise<Configuracion | undefined> {
    const configs = await this.getAll<Configuracion>('configuracion');
    return configs[0];
  }

  async saveConfiguracion(config: Configuracion): Promise<Configuracion> {
    const existing = await this.getConfiguracion();
    if (existing) {
      return this.update('configuracion', { ...config, id: existing.id });
    }
    return this.add('configuracion', config);
  }

  // Etiquetas
  async getEtiquetas(): Promise<Etiqueta[]> {
    return this.getAll<Etiqueta>('etiquetas');
  }

  async addEtiqueta(etiqueta: Etiqueta): Promise<Etiqueta> {
    return this.add('etiquetas', etiqueta);
  }

  async updateEtiqueta(etiqueta: Etiqueta): Promise<Etiqueta> {
    return this.update('etiquetas', etiqueta);
  }

  async deleteEtiqueta(id: string): Promise<void> {
    return this.delete('etiquetas', id);
  }

  // ============================================
  // Backup y Restore
  // ============================================

  async exportAll(): Promise<Record<string, any[]>> {
    return {
      insumos: await this.getInsumos(),
      recetas: await this.getRecetas(),
      clientes: await this.getClientes(),
      pedidos: await this.getPedidos(),
      proveedores: await this.getProveedores(),
      movimientos: await this.getMovimientos(),
      produccion: await this.getEventosProduccion(),
      etiquetas: await this.getEtiquetas(),
      configuracion: await this.getConfiguracion() ? [await this.getConfiguracion()!] : [],
    };
  }

  async importAll(data: Record<string, any[]>): Promise<void> {
    for (const [storeName, items] of Object.entries(data)) {
      if (this.db?.objectStoreNames.contains(storeName)) {
        const store = await this.getStore(storeName, 'readwrite');
        // Limpiar store existente
        await new Promise<void>((resolve, reject) => {
          const clearRequest = store.clear();
          clearRequest.onsuccess = () => resolve();
          clearRequest.onerror = () => reject(clearRequest.error);
        });
        // Agregar nuevos items
        for (const item of items) {
          await new Promise<void>((resolve, reject) => {
            const addRequest = store.add(item);
            addRequest.onsuccess = () => resolve();
            addRequest.onerror = () => reject(addRequest.error);
          });
        }
      }
    }
  }
}

// Instancia singleton
export const db = new Database();
