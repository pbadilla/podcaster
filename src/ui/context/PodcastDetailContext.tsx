'use client';

import { createContext, use, useCallback, useMemo, type ReactNode } from 'react';
import type { PodcastDetail } from '@/core/podcast/podcast';
import type { LoadResult } from '@/core/shared/loadResult';
import { useHydratedResource, type ResourceStatus } from '../hooks/useHydratedResource';
import { usePodcastStore } from './PodcastStoreContext';

interface PodcastDetailContextValue {
  podcastId: string;
  status: ResourceStatus;
  detail: PodcastDetail | null;
}

const PodcastDetailContext = createContext<PodcastDetailContextValue | null>(null);

interface PodcastDetailProviderProps {
  podcastId: string;
  initial: LoadResult<PodcastDetail>;
  children: ReactNode;
}

export const PodcastDetailProvider = ({
  podcastId,
  initial,
  children,
}: PodcastDetailProviderProps) => {
  const store = usePodcastStore();
  const load = useCallback(() => store.getPodcastDetail(podcastId), [store, podcastId]);
  const { status, data } = useHydratedResource({
    initial,
    remember: store.rememberPodcastDetail,
    load,
  });

  const value = useMemo(() => ({ podcastId, status, detail: data }), [podcastId, status, data]);

  return <PodcastDetailContext value={value}>{children}</PodcastDetailContext>;
};

export function usePodcastDetail(): PodcastDetailContextValue {
  const context = use(PodcastDetailContext);
  if (!context) throw new Error('usePodcastDetail must be used inside <PodcastDetailProvider>');
  return context;
}
