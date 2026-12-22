import type { Metadata } from 'next';
import { Suspense } from 'react';
import { findEpisode } from '@/core/podcast/findEpisode';
import { queryPodcastDetail } from '@/infrastructure/server/podcastQueries';
import { EpisodeDetail } from '@/ui/components/EpisodeDetail/EpisodeDetail';
import { EpisodesSkeleton } from '@/ui/components/Skeleton/Skeleton';

type EpisodePageProps = PageProps<'/podcast/[podcastId]/episode/[episodeId]'>;

export async function generateMetadata({ params }: EpisodePageProps): Promise<Metadata> {
  const { podcastId, episodeId } = await params;
  const result = await queryPodcastDetail(podcastId);
  if (result.status !== 'success') return { title: 'Episode' };
  const episode = findEpisode(result.data, episodeId);
  if (!episode) return { title: 'Episode' };
  return { title: { absolute: `${episode.title} · ${result.data.podcast.title} | Podcaster` } };
}

async function EpisodeSection({ params }: Pick<EpisodePageProps, 'params'>) {
  const { episodeId } = await params;
  return <EpisodeDetail episodeId={episodeId} />;
}

export default function EpisodePage({ params }: EpisodePageProps) {
  return (
    <Suspense fallback={<EpisodesSkeleton />}>
      <EpisodeSection params={params} />
    </Suspense>
  );
}
