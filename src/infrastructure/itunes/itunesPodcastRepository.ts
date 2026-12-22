import type { PodcastDetail, Podcast } from '@/core/podcast/podcast';
import type { PodcastRepository } from '@/core/podcast/podcastRepository';
import type { HttpClient } from '../http/httpClient';
import type { HtmlSanitizer } from '../sanitizer/htmlSanitizer';
import {
  isEpisodeResult,
  isPodcastResult,
  mapEpisode,
  mapTopPodcast,
  toEntries,
} from './itunesMappers';
import type { ItunesLookupResponse, ItunesTopPodcastsResponse } from './itunesTypes';
import { itunesUrls } from './itunesUrls';

interface ItunesRepositoryDeps {
  http: HttpClient;
  sanitizer: HtmlSanitizer;
  baseUrl: string;
}

export class ItunesPodcastRepository implements PodcastRepository {
  constructor(private readonly deps: ItunesRepositoryDeps) {}

  async getTopPodcasts(): Promise<Podcast[]> {
    const { http, baseUrl } = this.deps;
    const response = await http.getJson<ItunesTopPodcastsResponse>(itunesUrls.topPodcasts(baseUrl));
    return toEntries(response).map(mapTopPodcast);
  }

  async getPodcastDetail(podcastId: string): Promise<PodcastDetail | null> {
    const { http, baseUrl, sanitizer } = this.deps;
    const [lookup, topPodcasts] = await Promise.all([
      http.getJson<ItunesLookupResponse>(itunesUrls.podcastLookup(baseUrl, podcastId)),
      this.getTopPodcasts(),
    ]);

    const podcastResult = lookup.results.find(isPodcastResult);
    if (!podcastResult) return null;

    const fromTop = topPodcasts.find((podcast) => podcast.id === podcastId);
    const episodes = lookup.results
      .filter(isEpisodeResult)
      .map((episode) => mapEpisode(episode, sanitizer));

    return {
      podcast: {
        id: podcastId,
        title: fromTop?.title ?? podcastResult.collectionName,
        author: fromTop?.author ?? podcastResult.artistName,
        imageUrl: podcastResult.artworkUrl600 ?? fromTop?.imageUrl ?? '',
        summary: fromTop?.summary ?? '',
      },
      episodeCount: podcastResult.trackCount ?? episodes.length,
      episodes,
    };
  }
}
