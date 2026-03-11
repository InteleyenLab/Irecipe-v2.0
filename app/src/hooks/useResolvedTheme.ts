import { useSyncExternalStore } from 'react';
import type { Configuracion } from '@/types';

type PreferenciaTema = Configuracion['tema'];
type TemaResuelto = Exclude<PreferenciaTema, 'sistema'>;

function getSystemTheme(): TemaResuelto {
  if (typeof window === 'undefined') {
    return 'claro';
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

export function resolveTheme(preferencia?: PreferenciaTema | null): TemaResuelto {
  if (preferencia === 'oscuro' || preferencia === 'claro') {
    return preferencia;
  }

  return getSystemTheme();
}

export function applyResolvedTheme(theme: TemaResuelto) {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.classList.toggle('dark', theme === 'oscuro');
  document.documentElement.style.colorScheme = theme === 'oscuro' ? 'dark' : 'light';
}

function subscribeToSystemTheme(onChange: () => void) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', onChange);

  return () => mediaQuery.removeEventListener('change', onChange);
}

export function useResolvedTheme(preferencia?: PreferenciaTema | null) {
  const systemTheme: TemaResuelto = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemTheme,
    (): TemaResuelto => 'claro'
  );

  return preferencia === 'oscuro' || preferencia === 'claro' ? preferencia : systemTheme;
}
