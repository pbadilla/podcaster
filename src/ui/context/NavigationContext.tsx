'use client';

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const MAX_NAVIGATION_MS = 10_000;

interface NavigationContextValue {
  isNavigating: boolean;
  startNavigation: () => void;
  completeNavigation: () => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export const NavigationProvider = ({ children }: { children: ReactNode }) => {
  const [isNavigating, setIsNavigating] = useState(false);

  const startNavigation = useCallback(() => setIsNavigating(true), []);
  const completeNavigation = useCallback(() => setIsNavigating(false), []);

  useEffect(() => {
    window.addEventListener('popstate', startNavigation);
    return () => window.removeEventListener('popstate', startNavigation);
  }, [startNavigation]);

  useEffect(() => {
    if (!isNavigating) return;
    const timeout = window.setTimeout(completeNavigation, MAX_NAVIGATION_MS);
    return () => window.clearTimeout(timeout);
  }, [isNavigating, completeNavigation]);

  const value = useMemo(
    () => ({ isNavigating, startNavigation, completeNavigation }),
    [isNavigating, startNavigation, completeNavigation],
  );

  return <NavigationContext value={value}>{children}</NavigationContext>;
};

export function useNavigation(): NavigationContextValue {
  const context = use(NavigationContext);
  if (!context) throw new Error('useNavigation must be used inside <NavigationProvider>');
  return context;
}
