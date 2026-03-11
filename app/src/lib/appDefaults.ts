import type { Configuracion } from '@/types';

export const APP_DB_NAME = 'iRecipePRO';
export const APP_STORAGE_KEY = 'irecipe-storage';
export const APP_BACKUP_FORMAT = 'irecipe-backup';
export const APP_BACKUP_VERSION = '2.1-MVP';

const DEFAULT_CONFIG_ID = 'config-default';

function sanitizeTema(value: Configuracion['tema'] | undefined): Configuracion['tema'] {
  return value === 'oscuro' || value === 'sistema' || value === 'claro' ? value : 'claro';
}

const baseConfiguracion: Configuracion = {
  id: DEFAULT_CONFIG_ID,
  nombreNegocio: 'Mi Reposteria',
  direccion: '',
  telefono: '',
  email: '',
  nit: '',
  moneda: 'COP',
  simboloMoneda: '$',
  unidadPesoDefault: 'g',
  unidadVolumenDefault: 'ml',
  margenGananciaDefault: 30,
  salarioMensual: 0,
  costosServiciosMensual: 0,
  horasTrabajoDia: 8,
  diasTrabajoSemana: 6,
  tema: 'claro',
  colorPrimario: '#FF6B6B',
  notificaciones: true,
  backupAutomatico: false,
  frecuenciaBackup: 'semanal',
};

function numberOrDefault(value: number | undefined, fallback: number, minimum = 0): number {
  if (!Number.isFinite(value)) return fallback;

  return Math.max(minimum, Number(value));
}

export function createDefaultConfiguracion(overrides: Partial<Configuracion> = {}): Configuracion {
  const merged = { ...baseConfiguracion, ...overrides };

  return {
    ...merged,
    id: typeof merged.id === 'string' && merged.id.trim() ? merged.id : DEFAULT_CONFIG_ID,
    nombreNegocio:
      typeof merged.nombreNegocio === 'string' && merged.nombreNegocio.trim()
        ? merged.nombreNegocio.trim()
        : baseConfiguracion.nombreNegocio,
    direccion: merged.direccion?.trim() || '',
    telefono: merged.telefono?.trim() || '',
    email: merged.email?.trim() || '',
    nit: merged.nit?.trim() || '',
    moneda: merged.moneda?.trim() || baseConfiguracion.moneda,
    simboloMoneda: merged.simboloMoneda?.trim() || baseConfiguracion.simboloMoneda,
    margenGananciaDefault: numberOrDefault(merged.margenGananciaDefault, baseConfiguracion.margenGananciaDefault),
    salarioMensual: numberOrDefault(merged.salarioMensual, baseConfiguracion.salarioMensual),
    costosServiciosMensual: numberOrDefault(merged.costosServiciosMensual, baseConfiguracion.costosServiciosMensual),
    horasTrabajoDia: numberOrDefault(merged.horasTrabajoDia, baseConfiguracion.horasTrabajoDia, 1),
    diasTrabajoSemana: numberOrDefault(merged.diasTrabajoSemana, baseConfiguracion.diasTrabajoSemana, 1),
    tema: sanitizeTema(merged.tema),
    colorPrimario: merged.colorPrimario?.trim() || baseConfiguracion.colorPrimario,
    notificaciones: merged.notificaciones ?? baseConfiguracion.notificaciones,
    backupAutomatico: merged.backupAutomatico ?? baseConfiguracion.backupAutomatico,
    frecuenciaBackup: merged.frecuenciaBackup ?? baseConfiguracion.frecuenciaBackup,
    ultimoRespaldo: merged.ultimoRespaldo,
  };
}

export function sanitizeConfiguracion(configuracion?: Partial<Configuracion> | null): Configuracion {
  return createDefaultConfiguracion(configuracion ?? {});
}

export function createBackupMetadata() {
  return {
    app: 'iRecipe PRO',
    format: APP_BACKUP_FORMAT,
    version: APP_BACKUP_VERSION,
    fechaExportacion: new Date().toISOString(),
    generadoPor: 'iRecipe-PRO-System',
  };
}
