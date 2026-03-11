import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createBackupMetadata, createDefaultConfiguracion } from '@/lib/appDefaults';
import { ConfiguracionModule } from '@/components/configuracion/ConfiguracionModule';
import { useAppStore } from '@/store/appStore';

const successMock = vi.fn();
const errorMock = vi.fn();

vi.mock('@/hooks/useToast', () => ({
  useToast: () => ({
    success: successMock,
    error: errorMock,
  }),
}));

vi.mock('@/hooks/useResolvedTheme', () => ({
  useResolvedTheme: () => 'claro',
}));

function crearPayloadBackup() {
  return {
    insumos: [{ id: 'ins-1' }],
    recetas: [{ id: 'rec-1' }, { id: 'rec-2' }],
    clientes: [{ id: 'cli-1' }],
    pedidos: [{ id: 'ped-1' }],
    proveedores: [{ id: 'prov-1' }],
    movimientos: [],
    produccion: [],
    etiquetas: [],
    configuracion: [createDefaultConfiguracion()],
    metadata: [createBackupMetadata()],
  };
}

function prepararStore(overrides: Partial<ReturnType<typeof useAppStore.getState>> = {}) {
  useAppStore.setState((state) => ({
    ...state,
    configuracion: createDefaultConfiguracion(),
    insumos: [],
    recetas: [],
    clientes: [],
    pedidos: [],
    proveedores: [],
    exportData: vi.fn().mockResolvedValue(crearPayloadBackup()),
    importData: vi.fn().mockResolvedValue({ success: true }),
    resetData: vi.fn().mockResolvedValue(undefined),
    updateConfiguracion: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }));
}

function mockFileReader(result: string) {
  class MockFileReader {
    onload: ((event: ProgressEvent<FileReader>) => void) | null = null;

    readAsText() {
      this.onload?.({ target: { result } } as ProgressEvent<FileReader>);
    }
  }

  vi.stubGlobal('FileReader', MockFileReader as unknown as typeof FileReader);
}

describe('ConfiguracionModule', () => {
  beforeEach(() => {
    localStorage.clear();
    prepararStore();
    successMock.mockReset();
    errorMock.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('exporta un backup JSON y muestra confirmacion', async () => {
    const payload = crearPayloadBackup();
    const exportDataMock = vi.fn().mockResolvedValue(payload);
    const originalCreateElement = document.createElement.bind(document);
    const clickMock = vi.fn();
    const createObjectURLMock = vi.fn(() => 'blob:backup');
    const revokeObjectURLMock = vi.fn();

    prepararStore({ exportData: exportDataMock });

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

    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: createObjectURLMock,
      revokeObjectURL: revokeObjectURLMock,
    });

    render(<ConfiguracionModule />);

    fireEvent.click(screen.getByRole('button', { name: /Exportar Backup/i }));

    await waitFor(() => expect(exportDataMock).toHaveBeenCalledOnce());
    expect(createObjectURLMock).toHaveBeenCalledOnce();
    expect(clickMock).toHaveBeenCalledOnce();
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:backup');
    expect(successMock).toHaveBeenCalledWith('Backup creado', 'Los datos han sido exportados correctamente');
  });

  it('carga un archivo valido, muestra vista previa e importa los datos', async () => {
    const payload = crearPayloadBackup();
    const importDataMock = vi.fn().mockResolvedValue({ success: true });

    prepararStore({ importData: importDataMock });
    mockFileReader(JSON.stringify(payload));

    const { container } = render(<ConfiguracionModule />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['backup'], 'backup.json', { type: 'application/json' });

    fireEvent.change(input, { target: { files: [file] } });

    await screen.findByText('Confirmar Importación');
    expect(screen.getByText('Se importarán los siguientes datos:')).toBeInTheDocument();
    expect(screen.getByText('Insumos:')).toBeInTheDocument();
    expect(screen.getByText('Recetas:')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Importar Datos/i }));

    await waitFor(() => expect(importDataMock).toHaveBeenCalledWith(payload));
    expect(successMock).toHaveBeenCalledWith('Datos importados', 'Los datos han sido importados correctamente');
  });

  it('muestra error cuando el archivo seleccionado no contiene JSON valido', async () => {
    mockFileReader('contenido invalido');

    const { container } = render(<ConfiguracionModule />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['bad'], 'backup.json', { type: 'application/json' });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(errorMock).toHaveBeenCalledWith('Error', 'El archivo seleccionado no es válido');
    });
  });
});
