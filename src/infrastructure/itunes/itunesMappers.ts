import type { Episode, Podcast } from '@/core/podcast/podcast';
import type { HtmlSanitizer } from '../sanitizer/htmlSanitizer';
import type {
  ItunesEpisodeResult,
  ItunesPodcastResult,
  ItunesTopPodcastEntry,
  ItunesTopPodcastsResponse,
} from './itunesTypes';

const HTML_TAG = /<\/?[a-z][\s\S]*?>/i;

const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function toSafeHtml(raw: string, sanitizer: HtmlSanitizer): string {
  if (HTML_TAG.test(raw)) return sanitizer.sanitize(raw);
  return escapeHtml(raw.trim()).replace(/\r?\n/g, '<br />');
}

function largestImage(entry: ItunesTopPodcastEntry): string {
  const images = entry['im:image'] ?? [];
  const sorted = [...images].sort(
    (a, b) => Number(a.attributes?.height ?? 0) - Number(b.attributes?.height ?? 0),
  );
  return sorted.at(-1)?.label ?? '';
}

export function toEntries(response: ItunesTopPodcastsResponse): ItunesTopPodcastEntry[] {
  const { entry } = response.feed;
  if (!entry) return [];
  return Array.isArray(entry) ? entry : [entry];
}

export function mapTopPodcast(entry: ItunesTopPodcastEntry): Podcast {
  return {
    id: entry.id.attributes['im:id'],
    title: entry['im:name'].label,
    author: entry['im:artist'].label,
    imageUrl: largestImage(entry),
    summary: entry.summary?.label ?? '',
  };
}

export function mapEpisode(result: ItunesEpisodeResult, sanitizer: HtmlSanitizer): Episode {
  return {
    id: String(result.trackId),
    title: result.trackName,
    publishedAt: result.releaseDate,
    durationMs: result.trackTimeMillis ?? null,
    descriptionHtml: toSafeHtml(result.description ?? result.shortDescription ?? '', sanitizer),
    audioUrl: result.episodeUrl ?? '',
  };
}

export const isPodcastResult = (
  result: ItunesPodcastResult | ItunesEpisodeResult,
): result is ItunesPodcastResult => result.wrapperType === 'track';

export const isEpisodeResult = (
  result: ItunesPodcastResult | ItunesEpisodeResult,
): result is ItunesEpisodeResult => result.wrapperType === 'podcastEpisode';
