'use client';

import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { filterPodcasts } from '@/core/podcast/filterPodcasts';
import type { Podcast } from '@/core/podcast/podcast';
import type { LoadResult } from '@/core/shared/loadResult';
import { useHydratedResource, type ResourceStatus } from '../hooks/useHydratedResource';
import { usePodcastStore } from './PodcastStoreContext';

interface PodcastCatalogContextValue {
  status: ResourceStatus;
  podcasts: Podcast[];
  filteredPodcasts: Podcast[];
  filter: string;
  setFilter: (filter: string) => void;
}

const EMPTY: Podcast[] = [];

const PodcastCatalogContext = createContext<PodcastCatalogContextValue | null>(null);

interface PodcastCatalogProviderProps {
  initial: LoadResult<Podcast[]>;
  children: ReactNode;
}

export const PodcastCatalogProvider = ({ initial, children }: PodcastCatalogProviderProps) => {
  const store = usePodcastStore();
  const { status, data } = useHydratedResource({
    initial,
    remember: store.rememberTopPodcasts,
    load: store.getTopPodcasts,
  });
  const [filter, setFilter] = useState('');

  const podcasts = data ?? EMPTY;
  const filteredPodcasts = useMemo(() => filterPodcasts(podcasts, filter), [podcasts, filter]);

  const value = useMemo(
    () => ({ status, podcasts, filteredPodcasts, filter, setFilter }),
    [status, podcasts, filteredPodcasts, filter],
  );

  return <PodcastCatalogContext value={value}>{children}</PodcastCatalogContext>;
};

export function usePodcastCatalog(): PodcastCatalogContextValue {
  const context = use(PodcastCatalogContext);
  if (!context) throw new Error('usePodcastCatalog must be used inside <PodcastCatalogProvider>');
  return context;
}
