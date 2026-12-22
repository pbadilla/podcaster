import type { Podcast, PodcastDetail } from './podcast';

export interface PodcastRepository {
  getTopPodcasts(): Promise<Podcast[]>;
  getPodcastDetail(podcastId: string): Promise<PodcastDetail | null>;
}
