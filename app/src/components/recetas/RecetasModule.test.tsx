import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultConfiguracion } from '@/lib/appDefaults';
import { RecetasModule } from '@/components/recetas/RecetasModule';
import { useAppStore } from '@/store/appStore';
import type { Insumo, Receta } from '@/types';

const successMock = vi.fn();
const errorMock = vi.fn();

vi.mock('@/hooks/useToast', () => ({
  useToast: () => ({
    success: successMock,
    error: errorMock,
  }),
}));

function crearInsumoBase(overrides: Partial<Insumo> = {}): Insumo {
  return {
    id: 'ins-1',
    nombre: 'Harina de trigo',
    categoria: 'harinas',
    unidad: 'g',
    precio: 5000,
    contenidoNeto: 1000,
    unidadContenido: 'g',
    rendimiento: 100,
    stock: 10,
    stockMinimo: 1,
    fechaCreacion: '2026-03-10T00:00:00.000Z',
    fechaActualizacion: '2026-03-10T00:00:00.000Z',
    historialPrecios: [{ fecha: '2026-03-10T00:00:00.000Z', precio: 5000 }],
    alergenos: [],
    ...overrides,
  };
}

function crearRecetaBase(overrides: Partial<Receta> = {}): Receta {
  const insumo = crearInsumoBase();

  return {
    id: 'rec-1',
    nombre: 'Brownie base',
    categoria: 'brownie',
    nivelDificultad: 'facil',
    tiempoPreparacion: 20,
    tiempoCoccion: 30,
    tiempoTotal: 50,
    porciones: 4,
    porcionesOriginales: 4,
    ingredientes: [
      {
        id: 'ing-1',
        insumoId: insumo.id,
        insumo,
        cantidad: 200,
        unidad: 'g',
        cantidadOriginal: 200,
        unidadOriginal: 'g',
        costo: 1000,
        opcional: false,
      },
    ],
    instrucciones: ['Mezclar y hornear'],
    tags: [],
    costoTotal: 1000,
    costoPorPorcion: 250,
    precioSugerido: 357.14285714285717,
    margenGanancia: 30,
    esFavorita: false,
    fechaCreacion: '2026-03-10T00:00:00.000Z',
    fechaActualizacion: '2026-03-10T00:00:00.000Z',
    version: 1,
    alergenos: ['gluten'],
    ...overrides,
  };
}

function prepararStore(overrides: Partial<ReturnType<typeof useAppStore.getState>> = {}) {
  useAppStore.setState((state) => ({
    ...state,
    recetas: [],
    insumos: [crearInsumoBase()],
    configuracion: createDefaultConfiguracion({ margenGananciaDefault: 30 }),
    vistasModulos: {
      insumos: 'list',
      recetas: 'grid-md',
      clientes: 'list',
      pedidos: 'list',
      proveedores: 'list',
      produccion: 'list',
    },
    addReceta: vi.fn().mockResolvedValue(undefined),
    updateReceta: vi.fn().mockResolvedValue(undefined),
    deleteReceta: vi.fn().mockResolvedValue(undefined),
    setModuloViewMode: vi.fn(),
    ...overrides,
  }));
}

function stubBrowserApis() {
  vi.stubGlobal(
    'ResizeObserver',
    class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );

  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
}

async function seleccionarOpcion(triggerText: string, optionText: string) {
  fireEvent.click(screen.getByText(triggerText));
  const options = await screen.findAllByText(optionText);
  const option = options.find((element) => element.closest('[role="option"]')) ?? options[0];
  fireEvent.click(option);
}

describe('RecetasModule', () => {
  beforeEach(() => {
    localStorage.clear();
    stubBrowserApis();
    prepararStore();
    successMock.mockReset();
    errorMock.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('crea una receta calculando costos, precio sugerido y alergenos', async () => {
    const addRecetaMock = vi.fn().mockResolvedValue(undefined);

    prepararStore({ addReceta: addRecetaMock });

    render(<RecetasModule />);

    fireEvent.click(screen.getByRole('button', { name: /Nueva Receta/i }));

    fireEvent.change(screen.getByPlaceholderText('Ej: Torta de Chocolate'), {
      target: { value: 'Pan rapido' },
    });
    fireEvent.change(screen.getByLabelText('Porciones'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Tiempo Prep. (min)'), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('Tiempo Cocción (min)'), { target: { value: '20' } });

    await seleccionarOpcion('Seleccionar insumo', 'Harina de trigo');
    fireEvent.change(screen.getByPlaceholderText('Cantidad'), { target: { value: '200' } });
    fireEvent.click(screen.getByRole('button', { name: /^Agregar$/i }));

    fireEvent.change(screen.getByPlaceholderText('Escribe el paso a seguir...'), {
      target: { value: 'Mezclar ingredientes secos' },
    });
    fireEvent.click(
      within(screen.getByPlaceholderText('Escribe el paso a seguir...').parentElement as HTMLElement).getByRole('button')
    );

    fireEvent.change(screen.getByLabelText('Margen de Ganancia (%)'), { target: { value: '50' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear Receta/i }));

    await waitFor(() => expect(addRecetaMock).toHaveBeenCalledOnce());

    const recetaGuardada = addRecetaMock.mock.calls[0]?.[0];

    expect(recetaGuardada).toMatchObject({
      nombre: 'Pan rapido',
      costoTotal: 1000,
      costoPorPorcion: 250,
      precioSugerido: 500,
      tiempoTotal: 30,
      margenGanancia: 50,
      alergenos: ['gluten'],
    });
    expect(recetaGuardada.ingredientes).toHaveLength(1);
    expect(recetaGuardada.instrucciones).toEqual(['Mezclar ingredientes secos']);
    expect(recetaGuardada.version).toBe(1);
    expect(successMock).toHaveBeenCalledWith('Receta creada', 'Pan rapido ha sido creada correctamente');
  }, 20000);

  it('permite escalar una receta existente desde la interfaz', async () => {
    prepararStore({
      recetas: [crearRecetaBase()],
    });

    render(<RecetasModule />);

    fireEvent.click(screen.getByRole('button', { name: /Escalar/i }));
    fireEvent.change(within(screen.getByRole('dialog')).getByRole('spinbutton'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: /Escalar Receta/i }));

    await waitFor(() => {
      expect(successMock).toHaveBeenCalledWith('Receta escalada', 'Ahora la receta es para 8 porciones');
    });
    expect(screen.queryByText('Receta:')).not.toBeInTheDocument();
  }, 20000);
});
