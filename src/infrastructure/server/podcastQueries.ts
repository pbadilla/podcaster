import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import type { Podcast, PodcastDetail } from '@/core/podcast/podcast';
import type { LoadResult } from '@/core/shared/loadResult';
import { serverPodcastRepository } from './serverPodcastRepository';

async function getCachedTopPodcasts(): Promise<Podcast[]> {
  'use cache';
  cacheLife('podcasts');
  cacheTag('podcasts');
  return serverPodcastRepository.getTopPodcasts();
}

async function getCachedPodcastDetail(podcastId: string): Promise<PodcastDetail | null> {
  'use cache';
  cacheLife('podcasts');
  cacheTag('podcasts', `podcast:${podcastId}`);
  return serverPodcastRepository.getPodcastDetail(podcastId);
}

async function handleFailure(error: unknown, context: string): Promise<{ status: 'unavailable' }> {
  unstable_rethrow(error);
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`[podcasts] ${context} failed on the server: ${reason}`);
  await connection();
  return { status: 'unavailable' };
}

export async function queryTopPodcasts(): Promise<LoadResult<Podcast[]>> {
  try {
    return { status: 'success', data: await getCachedTopPodcasts() };
  } catch (error) {
    return handleFailure(error, 'top podcasts');
  }
}

export async function queryPodcastDetail(podcastId: string): Promise<LoadResult<PodcastDetail>> {
  try {
    const detail = await getCachedPodcastDetail(podcastId);
    return detail ? { status: 'success', data: detail } : { status: 'not-found' };
  } catch (error) {
    return handleFailure(error, `podcast ${podcastId}`);
  }
}
