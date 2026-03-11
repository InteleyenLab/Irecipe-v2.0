import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createBackupMetadata, createDefaultConfiguracion } from '@/lib/appDefaults';
import { db } from '@/lib/db';
import { useAppStore } from '@/store/appStore';

function crearPayloadBackup() {
  return {
    insumos: [],
    recetas: [],
    clientes: [],
    pedidos: [],
    proveedores: [],
    movimientos: [],
    produccion: [],
    etiquetas: [],
    configuracion: [createDefaultConfiguracion()],
    metadata: [createBackupMetadata()],
  };
}

describe('appStore backup', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      configuracion: createDefaultConfiguracion(),
      insumos: [],
      recetas: [],
      clientes: [],
      pedidos: [],
      proveedores: [],
      eventosProduccion: [],
      etiquetas: [],
      metricas: null,
      notificaciones: [],
      vistaActual: 'dashboard',
      sidebarOpen: true,
      isLoading: false,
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
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('actualiza ultimoRespaldo antes de exportar los datos', async () => {
    const exportedData = crearPayloadBackup();

    const exportSpy = vi.spyOn(db, 'exportAll').mockResolvedValue(exportedData);
    const saveSpy = vi.spyOn(db, 'saveConfiguracion').mockImplementation(async (config) => createDefaultConfiguracion(config));

    const result = await useAppStore.getState().exportData();

    expect(result).toBe(exportedData);
    expect(exportSpy).toHaveBeenCalledOnce();
    expect(saveSpy).toHaveBeenCalledOnce();
    expect(useAppStore.getState().configuracion?.ultimoRespaldo).toBeTruthy();
    expect(saveSpy.mock.calls[0]?.[0]).toMatchObject({
      ultimoRespaldo: useAppStore.getState().configuracion?.ultimoRespaldo,
    });
  });

  it('rechaza la importacion cuando el backup no es valido', async () => {
    const validateSpy = vi.spyOn(db, 'validateBackup').mockReturnValue({
      valid: false,
      error: 'Backup invalido',
    });
    const importSpy = vi.spyOn(db, 'importAll').mockResolvedValue();

    const result = await useAppStore.getState().importData({} as Record<string, unknown[]>);

    expect(result).toEqual({ success: false, error: 'Backup invalido' });
    expect(validateSpy).toHaveBeenCalledOnce();
    expect(importSpy).not.toHaveBeenCalled();
  });

  it('importa datos validos y recalcula el estado operativo', async () => {
    const payload = crearPayloadBackup();
    const cargarDatosMock = vi.fn().mockResolvedValue(undefined);
    const calcularMetricasMock = vi.fn().mockResolvedValue(undefined);

    vi.spyOn(db, 'validateBackup').mockReturnValue({ valid: true });
    const importSpy = vi.spyOn(db, 'importAll').mockResolvedValue();

    useAppStore.setState({
      cargarDatos: cargarDatosMock,
      calcularMetricas: calcularMetricasMock,
    });

    const result = await useAppStore.getState().importData(payload);

    expect(result).toEqual({ success: true });
    expect(importSpy).toHaveBeenCalledWith(payload);
    expect(cargarDatosMock).toHaveBeenCalledOnce();
    expect(calcularMetricasMock).toHaveBeenCalledOnce();
    expect(useAppStore.getState().notificaciones[0]).toMatchObject({
      tipo: 'success',
      titulo: 'Datos importados',
    });
  });

  it('reinicia los datos locales y restablece la configuracion base', async () => {
    const configuracionReiniciada = createDefaultConfiguracion({ nombreNegocio: 'Negocio Reiniciado' });
    const calcularMetricasMock = vi.fn().mockResolvedValue(undefined);

    vi.spyOn(db, 'clearAllData').mockResolvedValue();
    const ensureSpy = vi.spyOn(db, 'ensureConfiguracion').mockResolvedValue(configuracionReiniciada);

    useAppStore.setState({
      insumos: [{ id: '1' } as never],
      recetas: [{ id: '1' } as never],
      clientes: [{ id: '1' } as never],
      pedidos: [{ id: '1' } as never],
      proveedores: [{ id: '1' } as never],
      eventosProduccion: [{ id: '1' } as never],
      etiquetas: [{ id: '1' } as never],
      metricas: { totalRecetas: 1 } as never,
      notificaciones: [{ id: 'n1' } as never],
      vistaActual: 'insumos',
      busquedaGlobal: 'azucar',
      filtrosActivos: { categoria: 'harinas' },
      calcularMetricas: calcularMetricasMock,
    });

    await useAppStore.getState().resetData();

    expect(ensureSpy).toHaveBeenCalledOnce();
    expect(calcularMetricasMock).toHaveBeenCalledOnce();
    expect(useAppStore.getState().configuracion).toEqual(configuracionReiniciada);
    expect(useAppStore.getState().insumos).toEqual([]);
    expect(useAppStore.getState().recetas).toEqual([]);
    expect(useAppStore.getState().clientes).toEqual([]);
    expect(useAppStore.getState().pedidos).toEqual([]);
    expect(useAppStore.getState().proveedores).toEqual([]);
    expect(useAppStore.getState().eventosProduccion).toEqual([]);
    expect(useAppStore.getState().etiquetas).toEqual([]);
    expect(useAppStore.getState().notificaciones).toEqual([]);
    expect(useAppStore.getState().vistaActual).toBe('dashboard');
    expect(useAppStore.getState().busquedaGlobal).toBe('');
    expect(useAppStore.getState().filtrosActivos).toEqual({});
    expect(useAppStore.getState().isLoading).toBe(false);
  });
});
