import { Suspense } from 'react';
import { queryTopPodcasts } from '@/infrastructure/server/podcastQueries';
import { PodcastCatalogProvider } from '@/ui/context/PodcastCatalogContext';
import { PodcastCatalog } from '@/ui/components/PodcastCatalog/PodcastCatalog';
import { PodcastGridSkeleton } from '@/ui/components/Skeleton/Skeleton';

async function TopPodcasts() {
  const result = await queryTopPodcasts();
  return (
    <PodcastCatalogProvider initial={result}>
      <PodcastCatalog />
    </PodcastCatalogProvider>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PodcastGridSkeleton />}>
      <TopPodcasts />
    </Suspense>
  );
}
