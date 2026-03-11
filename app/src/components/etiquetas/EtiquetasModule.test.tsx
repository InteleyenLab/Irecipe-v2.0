import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultConfiguracion } from '@/lib/appDefaults';
import { EtiquetasModule } from '@/components/etiquetas/EtiquetasModule';
import { useAppStore } from '@/store/appStore';
import type { Etiqueta, Insumo, Receta } from '@/types';
import html2canvas from 'html2canvas';

const successMock = vi.fn();
const errorMock = vi.fn();

vi.mock('@/hooks/useToast', () => ({
  useToast: () => ({
    success: successMock,
    error: errorMock,
  }),
}));

vi.mock('html2canvas', () => ({
  default: vi.fn(),
}));

function crearInsumoBase(): Insumo {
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
    alergenos: ['gluten'],
  };
}

function crearRecetaBase(): Receta {
  const insumo = crearInsumoBase();

  return {
    id: 'rec-1',
    nombre: 'Brownie clasico',
    categoria: 'brownie',
    nivelDificultad: 'facil',
    tiempoPreparacion: 20,
    tiempoCoccion: 25,
    tiempoTotal: 45,
    porciones: 8,
    porcionesOriginales: 8,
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
    instrucciones: ['Mezclar', 'Hornear'],
    tags: [],
    costoTotal: 1000,
    costoPorPorcion: 125,
    precioSugerido: 250,
    margenGanancia: 50,
    esFavorita: false,
    fechaCreacion: '2026-03-10T00:00:00.000Z',
    fechaActualizacion: '2026-03-10T00:00:00.000Z',
    version: 1,
    alergenos: ['gluten'],
  };
}

function crearEtiquetaBase(): Etiqueta {
  return {
    id: 'et-1',
    nombre: 'Etiqueta Brownie',
    plantilla: 'completa',
    recetaId: 'rec-1',
    contenido: {
      nombreProducto: 'Brownie clasico',
      ingredientes: 'Harina de trigo',
      alergenos: ['gluten'],
      pesoNeto: 120,
      fechaElaboracion: '2026-03-10',
      fechaVencimiento: '2026-03-14',
      lote: 'L-001',
      precio: 250,
    },
    diseno: {
      ancho: 8,
      alto: 5,
      orientacion: 'horizontal',
    },
  };
}

function prepararStore(overrides: Partial<ReturnType<typeof useAppStore.getState>> = {}) {
  useAppStore.setState((state) => ({
    ...state,
    recetas: [crearRecetaBase()],
    etiquetas: [],
    configuracion: createDefaultConfiguracion({ nombreNegocio: 'iRecipe Bakery' }),
    addEtiqueta: vi.fn().mockResolvedValue(undefined),
    updateEtiqueta: vi.fn().mockResolvedValue(undefined),
    deleteEtiqueta: vi.fn().mockResolvedValue(undefined),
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

describe('EtiquetasModule', () => {
  beforeEach(() => {
    localStorage.clear();
    stubBrowserApis();
    prepararStore();
    successMock.mockReset();
    errorMock.mockReset();
    vi.mocked(html2canvas).mockResolvedValue({
      toDataURL: () => 'data:image/png;base64,fake-image',
    } as HTMLCanvasElement);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('carga datos desde una receta y crea una etiqueta basica', async () => {
    const addEtiquetaMock = vi.fn().mockResolvedValue(undefined);

    prepararStore({ addEtiqueta: addEtiquetaMock });

    render(<EtiquetasModule />);

    fireEvent.click(screen.getByRole('button', { name: /Nueva Etiqueta/i }));
    fireEvent.change(screen.getByPlaceholderText('Ej: Etiqueta Torta Chocolate'), {
      target: { value: 'Etiqueta Brownie Premium' },
    });

    await seleccionarOpcion('Seleccionar receta (opcional)', 'Brownie clasico');

    await waitFor(() => {
      expect(screen.getAllByDisplayValue('Brownie clasico').length).toBeGreaterThan(0);
    });
    expect(screen.getByDisplayValue('Harina de trigo')).toBeInTheDocument();
    expect(screen.getByDisplayValue('250')).toBeInTheDocument();
    expect(screen.getByText('Gluten')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Crear Etiqueta/i }));

    await waitFor(() => expect(addEtiquetaMock).toHaveBeenCalledOnce());

    const etiquetaGuardada = addEtiquetaMock.mock.calls[0]?.[0];

    expect(etiquetaGuardada).toMatchObject({
      nombre: 'Etiqueta Brownie Premium',
      recetaId: 'rec-1',
      contenido: {
        nombreProducto: 'Brownie clasico',
        ingredientes: 'Harina de trigo',
        alergenos: ['gluten'],
        precio: 250,
      },
    });
    expect(etiquetaGuardada.id).toBeTruthy();
    expect(successMock).toHaveBeenCalledWith('Etiqueta creada', 'Etiqueta Brownie Premium ha sido creada correctamente');
  }, 20000);

  it('descarga la etiqueta en PNG desde la vista previa', async () => {
    const clickMock = vi.fn();
    const originalCreateElement = document.createElement.bind(document);

    prepararStore({ etiquetas: [crearEtiquetaBase()] });

    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      const element = originalCreateElement(tagName);

      if (tagName.toLowerCase() === 'a') {
        Object.defineProperty(element, 'click', {
          configurable: true,
          value: clickMock,
        });
      }

      return element;
    });

    render(<EtiquetasModule />);

    fireEvent.click(screen.getByRole('button', { name: /Ver/i }));
    fireEvent.click(screen.getByRole('button', { name: /Descargar/i }));

    await waitFor(() => expect(html2canvas).toHaveBeenCalledOnce());
    expect(clickMock).toHaveBeenCalledOnce();
    expect(successMock).toHaveBeenCalledWith('Etiqueta descargada', 'La etiqueta se descargo como imagen PNG');
    expect(within(screen.getByRole('dialog')).getByText('Brownie clasico')).toBeInTheDocument();
  }, 20000);
});
