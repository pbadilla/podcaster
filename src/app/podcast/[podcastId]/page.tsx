import { EpisodeList } from '@/ui/components/EpisodeList/EpisodeList';
import { RequestTimeMarker } from '@/ui/components/RequestTimeMarker/RequestTimeMarker';

export default function PodcastPage() {
  return (
    <>
      <EpisodeList />
      <RequestTimeMarker />
    </>
  );
}
