export interface Podcast {
  id: string;
  title: string;
  author: string;
  imageUrl: string;
  summary: string;
}

export interface Episode {
  id: string;
  title: string;
  publishedAt: string;
  durationMs: number | null;
  descriptionHtml: string;
  audioUrl: string;
}

export interface PodcastDetail {
  podcast: Podcast;
  episodeCount: number;
  episodes: Episode[];
}
