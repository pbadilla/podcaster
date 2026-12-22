import type { Metadata } from 'next';
import { Suspense } from 'react';
import { queryPodcastDetail } from '@/infrastructure/server/podcastQueries';
import { PodcastDetailProvider } from '@/ui/context/PodcastDetailContext';
import { PodcastDetailLayout } from '@/ui/components/PodcastDetailLayout/PodcastDetailLayout';
import { PodcastDetailSkeleton } from '@/ui/components/Skeleton/Skeleton';

export async function generateMetadata({
  params,
}: LayoutProps<'/podcast/[podcastId]'>): Promise<Metadata> {
  const { podcastId } = await params;
  const result = await queryPodcastDetail(podcastId);
  if (result.status === 'not-found') {
    return { title: 'Podcast not found', robots: { index: false } };
  }
  if (result.status !== 'success') return { title: 'Podcast' };
  const { podcast } = result.data;
  return { title: podcast.title, description: podcast.summary || undefined };
}

async function PodcastDetailBoundary({ params, children }: LayoutProps<'/podcast/[podcastId]'>) {
  const { podcastId } = await params;
  const result = await queryPodcastDetail(podcastId);

  return (
    <PodcastDetailProvider key={podcastId} podcastId={podcastId} initial={result}>
      {result.status === 'not-found' ? (
        children
      ) : (
        <PodcastDetailLayout>{children}</PodcastDetailLayout>
      )}
    </PodcastDetailProvider>
  );
}

export default function PodcastLayout(props: LayoutProps<'/podcast/[podcastId]'>) {
  return (
    <Suspense fallback={<PodcastDetailSkeleton />}>
      <PodcastDetailBoundary {...props} />
    </Suspense>
  );
}
