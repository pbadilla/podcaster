interface Label {
  label: string;
}

export interface ItunesTopPodcastEntry {
  'im:name': Label;
  'im:image': Array<Label & { attributes?: { height?: string } }>;
  summary?: Label;
  'im:artist': Label;
  id: Label & { attributes: { 'im:id': string } };
}

export interface ItunesTopPodcastsResponse {
  feed: { entry?: ItunesTopPodcastEntry[] | ItunesTopPodcastEntry };
}

export interface ItunesPodcastResult {
  wrapperType: 'track';
  kind: 'podcast';
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl600?: string;
  artworkUrl100?: string;
  trackCount?: number;
}

export interface ItunesEpisodeResult {
  wrapperType: 'podcastEpisode';
  trackId: number;
  trackName: string;
  releaseDate: string;
  trackTimeMillis?: number;
  description?: string;
  shortDescription?: string;
  episodeUrl?: string;
}

export interface ItunesLookupResponse {
  resultCount: number;
  results: Array<ItunesPodcastResult | ItunesEpisodeResult>;
}
