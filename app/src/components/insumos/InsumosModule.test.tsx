import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultConfiguracion } from '@/lib/appDefaults';
import { InsumosModule } from '@/components/insumos/InsumosModule';
import { useAppStore } from '@/store/appStore';

const successMock = vi.fn();
const errorMock = vi.fn();

vi.mock('@/hooks/useToast', () => ({
  useToast: () => ({
    success: successMock,
    error: errorMock,
  }),
}));

function prepararStore(overrides: Partial<ReturnType<typeof useAppStore.getState>> = {}) {
  useAppStore.setState((state) => ({
    ...state,
    insumos: [],
    configuracion: createDefaultConfiguracion(),
    vistasModulos: {
      insumos: 'list',
      recetas: 'list',
      clientes: 'list',
      pedidos: 'list',
      proveedores: 'list',
      produccion: 'list',
    },
    addInsumo: vi.fn().mockResolvedValue(undefined),
    updateInsumo: vi.fn().mockResolvedValue(undefined),
    deleteInsumo: vi.fn().mockResolvedValue(undefined),
    setModuloViewMode: vi.fn(),
    ...overrides,
  }));
}

function obtenerInputPorFila(texto: RegExp | string) {
  const row = screen.getByText(texto, { exact: false }).closest('tr');

  if (!row) {
    throw new Error(`No se encontro la fila para ${String(texto)}`);
  }

  const input = within(row).getByRole('spinbutton');
  return input as HTMLInputElement;
}

describe('InsumosModule', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'ResizeObserver',
      class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    prepararStore();
    successMock.mockReset();
    errorMock.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('calcula rendimiento y guarda el insumo con valores derivados', async () => {
    const addInsumoMock = vi.fn().mockResolvedValue(undefined);

    prepararStore({ addInsumo: addInsumoMock });

    render(<InsumosModule />);

    fireEvent.click(screen.getByRole('button', { name: /Nuevo Insumo/i }));

    fireEvent.change(screen.getByPlaceholderText('Ej: Harina de trigo todo uso'), {
      target: { value: 'Papa criolla' },
    });
    fireEvent.change(obtenerInputPorFila(/Precio de Compra/), { target: { value: '12000' } });
    fireEvent.change(obtenerInputPorFila(/Contenido Neto/), { target: { value: '1000' } });
    fireEvent.change(obtenerInputPorFila(/Peso Neto/), { target: { value: '800' } });

    expect(screen.getByText('80.00%')).toBeInTheDocument();
    expect(screen.getByText('1.25x')).toBeInTheDocument();
    expect(screen.getByText(/125g/)).toBeInTheDocument();
    expect(screen.getByText('15.0000')).toBeInTheDocument();
    expect(screen.getByText(/20% desperdicio/)).toBeInTheDocument();
    expect(screen.getByText(/200.00 g de desperdicio/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Crear Insumo/i }));

    await waitFor(() => expect(addInsumoMock).toHaveBeenCalledOnce());

    const insumoGuardado = addInsumoMock.mock.calls[0]?.[0];

    expect(insumoGuardado).toMatchObject({
      nombre: 'Papa criolla',
      precio: 12000,
      contenidoNeto: 1000,
      pesoNeto: 800,
      rendimiento: 80,
      factorRendimiento: 1.25,
      costoKgNeto: 15,
      alergenos: [],
    });
    expect(insumoGuardado.id).toBeTruthy();
    expect(insumoGuardado.historialPrecios).toHaveLength(1);
    expect(insumoGuardado.historialPrecios[0]).toMatchObject({ precio: 12000 });
    expect(successMock).toHaveBeenCalledWith('Insumo creado', 'Papa criolla ha sido agregado correctamente');
  }, 20000);

  it('permite limpiar campos opcionales y seleccionar alergenos antes de guardar', async () => {
    const addInsumoMock = vi.fn().mockResolvedValue(undefined);

    prepararStore({ addInsumo: addInsumoMock });

    render(<InsumosModule />);

    fireEvent.click(screen.getByRole('button', { name: /Nuevo Insumo/i }));

    fireEvent.change(screen.getByPlaceholderText('Ej: Harina de trigo todo uso'), {
      target: { value: 'Mantequilla clarificada' },
    });
    fireEvent.change(obtenerInputPorFila(/Precio de Compra/), { target: { value: '24000' } });
    fireEvent.change(obtenerInputPorFila(/Contenido Neto/), { target: { value: '1000' } });
    fireEvent.change(obtenerInputPorFila(/Peso Neto/), { target: { value: '1000' } });

    fireEvent.click(screen.getByRole('button', { name: /Opciones Avanzadas/i }));

    fireEvent.change(obtenerInputPorFila(/Stock Mínimo/), { target: { value: '5' } });
    fireEvent.change(obtenerInputPorFila(/Stock Mínimo/), { target: { value: '' } });
    fireEvent.change(screen.getByPlaceholderText('0 (opcional)'), { target: { value: '20' } });
    fireEvent.change(screen.getByPlaceholderText('0 (opcional)'), { target: { value: '' } });

    fireEvent.click(screen.getByText('lactosa'));

    fireEvent.click(screen.getByRole('button', { name: /Crear Insumo/i }));

    await waitFor(() => expect(addInsumoMock).toHaveBeenCalledOnce());

    const insumoGuardado = addInsumoMock.mock.calls[0]?.[0];

    expect(insumoGuardado).toMatchObject({
      nombre: 'Mantequilla clarificada',
      rendimiento: 100,
      factorRendimiento: 1,
      costoKgNeto: 24,
      alergenos: ['lactosa'],
    });
    expect(insumoGuardado.stockMinimo).toBeUndefined();
    expect(insumoGuardado.stockMaximo).toBeUndefined();
  }, 20000);
});
