import type { Episode, PodcastDetail } from './podcast';

export function findEpisode(detail: PodcastDetail, episodeId: string): Episode | undefined {
  return detail.episodes.find((episode) => episode.id === episodeId);
}
