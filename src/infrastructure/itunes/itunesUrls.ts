import { EPISODES_LIMIT, MUSIC_GENRE_ID, TOP_PODCASTS_LIMIT } from '@/config/constants';

export const itunesUrls = {
  topPodcasts: (baseUrl: string): string =>
    `${baseUrl}/us/rss/toppodcasts/limit=${TOP_PODCASTS_LIMIT}/genre=${MUSIC_GENRE_ID}/json`,
  podcastLookup: (baseUrl: string, podcastId: string): string =>
    `${baseUrl}/lookup?id=${encodeURIComponent(podcastId)}&media=podcast&entity=podcastEpisode&limit=${EPISODES_LIMIT}`,
};
