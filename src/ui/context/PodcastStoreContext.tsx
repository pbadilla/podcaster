'use client';

import { createContext, use } from 'react';
import {
  podcastBrowserStore,
  type PodcastBrowserStore,
} from '@/infrastructure/browser/podcastBrowserStore';

const PodcastStoreContext = createContext<PodcastBrowserStore>(podcastBrowserStore);

export const PodcastStoreProvider = PodcastStoreContext;

export function usePodcastStore(): PodcastBrowserStore {
  return use(PodcastStoreContext);
}
