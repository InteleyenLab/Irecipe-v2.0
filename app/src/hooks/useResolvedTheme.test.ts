import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { applyResolvedTheme, resolveTheme, useResolvedTheme } from '@/hooks/useResolvedTheme';

function mockMatchMedia(matches = false) {
  let currentMatches = matches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const addListener = (listener: ((this: MediaQueryList, ev: MediaQueryListEvent) => unknown) | null) => {
    if (listener) {
      listeners.add(listener as (event: MediaQueryListEvent) => void);
    }
  };

  const removeListener = (listener: ((this: MediaQueryList, ev: MediaQueryListEvent) => unknown) | null) => {
    if (listener) {
      listeners.delete(listener as (event: MediaQueryListEvent) => void);
    }
  };

  const mediaQueryList: MediaQueryList = {
    matches: currentMatches,
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      listeners.add(listener as (event: MediaQueryListEvent) => void);
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      listeners.delete(listener as (event: MediaQueryListEvent) => void);
    },
    addListener,
    removeListener,
    dispatchEvent: event => {
      listeners.forEach(listener => listener(event as MediaQueryListEvent));
      return true;
    },
  };

  vi.stubGlobal('window', window);
  vi.spyOn(window, 'matchMedia').mockImplementation(() => mediaQueryList);

  return {
    setMatches(nextMatches: boolean) {
      currentMatches = nextMatches;
      Object.defineProperty(mediaQueryList, 'matches', {
        configurable: true,
        get: () => currentMatches,
      });

      mediaQueryList.dispatchEvent({ matches: nextMatches } as MediaQueryListEvent);
    },
  };
}

describe('useResolvedTheme', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
  });

  it('resuelve temas explicitos sin depender del sistema', () => {
    expect(resolveTheme('claro')).toBe('claro');
    expect(resolveTheme('oscuro')).toBe('oscuro');
  });

  it('aplica el tema resuelto sobre el documento', () => {
    applyResolvedTheme('oscuro');

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');

    applyResolvedTheme('claro');

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('sigue el tema del sistema cuando la preferencia es sistema', () => {
    const mediaQuery = mockMatchMedia(false);
    const { result } = renderHook(() => useResolvedTheme('sistema'));

    expect(result.current).toBe('claro');

    act(() => {
      mediaQuery.setMatches(true);
    });

    expect(result.current).toBe('oscuro');
  });
});
