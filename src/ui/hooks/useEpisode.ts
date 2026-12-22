'use client';

import { findEpisode } from '@/core/podcast/findEpisode';
import type { Episode, PodcastDetail } from '@/core/podcast/podcast';
import type { ResourceStatus } from './useHydratedResource';
import { usePodcastDetail } from '../context/PodcastDetailContext';

interface EpisodeState {
  status: ResourceStatus;
  detail: PodcastDetail | null;
  episode: Episode | null;
}

export function useEpisode(episodeId: string): EpisodeState {
  const { status, detail } = usePodcastDetail();
  if (status !== 'success' || !detail) return { status, detail, episode: null };
  const episode = findEpisode(detail, episodeId) ?? null;
  return { status: episode ? 'success' : 'not-found', detail, episode };
}
