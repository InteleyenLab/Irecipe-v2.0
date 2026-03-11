import { describe, expect, it } from 'vitest';

import { createBackupMetadata, createDefaultConfiguracion, sanitizeConfiguracion } from '@/lib/appDefaults';

describe('appDefaults', () => {
  it('crea una configuracion valida por defecto', () => {
    const config = createDefaultConfiguracion();

    expect(config.id).toBeTruthy();
    expect(config.nombreNegocio).toBeTruthy();
    expect(config.moneda).toBe('COP');
    expect(config.simboloMoneda).toBe('$');
  });

  it('completa configuraciones parciales sin perder campos requeridos', () => {
    const config = sanitizeConfiguracion({ nombreNegocio: 'Panaderia Demo', horasTrabajoDia: 0 });

    expect(config.nombreNegocio).toBe('Panaderia Demo');
    expect(config.id).toBeTruthy();
    expect(config.horasTrabajoDia).toBeGreaterThanOrEqual(1);
    expect(config.colorPrimario).toBe('#FF6B6B');
  });

  it('normaliza el tema cuando llega un valor invalido', () => {
    const config = sanitizeConfiguracion({ tema: 'invalido' as never });

    expect(config.tema).toBe('claro');
  });

  it('genera metadata de backup con formato y version', () => {
    const metadata = createBackupMetadata();

    expect(metadata.app).toBe('iRecipe PRO');
    expect(metadata.format).toBe('irecipe-backup');
    expect(metadata.version).toBeTruthy();
  });
});
