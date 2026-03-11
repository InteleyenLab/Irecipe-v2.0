import { describe, expect, it } from 'vitest';

import { Database } from '@/lib/db';
import { createBackupMetadata, createDefaultConfiguracion } from '@/lib/appDefaults';

describe('Database backup validation', () => {
  const database = new Database();

  it('acepta backups validos', () => {
    const result = database.validateBackup({
      insumos: [],
      recetas: [],
      clientes: [],
      pedidos: [],
      configuracion: [createDefaultConfiguracion()],
      metadata: [createBackupMetadata()],
    });

    expect(result.valid).toBe(true);
  });

  it('rechaza backups sin stores obligatorios', () => {
    const result = database.validateBackup({
      metadata: [createBackupMetadata()],
      insumos: [],
      recetas: [],
      clientes: [],
    });

    expect(result.valid).toBe(false);
    expect(result.error).toContain('pedidos');
  });

  it('rechaza metadata con formato incorrecto', () => {
    const result = database.validateBackup({
      insumos: [],
      recetas: [],
      clientes: [],
      pedidos: [],
      metadata: [{ format: 'otro', version: '1.0.0' }],
    });

    expect(result.valid).toBe(false);
  });
});
