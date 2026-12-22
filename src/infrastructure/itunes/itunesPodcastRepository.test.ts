import { beforeEach, describe, expect, it, mock } from 'bun:test';
import { fixtures } from '../../../test/support/fixtures';
import type { HttpClient } from '../http/httpClient';
import { xssHtmlSanitizer } from '../sanitizer/xssHtmlSanitizer';
import { ItunesPodcastRepository } from './itunesPodcastRepository';

const BASE_URL = 'https://itunes.test';

function fakeHttp(responses: Record<string, unknown>) {
  const getJson = mock(async (url: string) => {
    if (!(url in responses)) throw new Error(`Unexpected request: ${url}`);
    return responses[url];
  });
  return { client: { getJson } as unknown as HttpClient, getJson };
}

const topUrl = `${BASE_URL}/us/rss/toppodcasts/limit=100/genre=1310/json`;
const lookupUrl = (id: string) =>
  `${BASE_URL}/lookup?id=${id}&media=podcast&entity=podcastEpisode&limit=20`;

describe('ItunesPodcastRepository', () => {
  let http: ReturnType<typeof fakeHttp>;
  let repository: ItunesPodcastRepository;

  beforeEach(() => {
    http = fakeHttp({
      [topUrl]: fixtures.topPodcasts,
      [lookupUrl(fixtures.joeBuddenId)]: fixtures.lookupJoeBudden,
      [lookupUrl('404')]: { resultCount: 0, results: [] },
    });
    repository = new ItunesPodcastRepository({
      http: http.client,
      sanitizer: xssHtmlSanitizer,
      baseUrl: BASE_URL,
    });
  });

  describe('getTopPodcasts', () => {
    it('requests the top 100 music podcasts feed', async () => {
      await repository.getTopPodcasts();
      expect(http.getJson).toHaveBeenCalledWith(topUrl);
    });

    it('maps every entry to a domain Podcast with the biggest image', async () => {
      const podcasts = await repository.getTopPodcasts();

      expect(podcasts).toHaveLength(fixtures.topPodcasts.feed.entry.length);
      expect(podcasts[0]).toEqual({
        id: fixtures.joeBuddenId,
        title: 'The Joe Budden Podcast',
        author: 'The Joe Budden Network',
        imageUrl: expect.stringContaining('170x170'),
        summary: expect.any(String),
      });
    });

    it('returns an empty list when the feed has no entries', async () => {
      const empty = fakeHttp({ [topUrl]: { feed: {} } });
      const repo = new ItunesPodcastRepository({
        http: empty.client,
        sanitizer: xssHtmlSanitizer,
        baseUrl: BASE_URL,
      });

      expect(await repo.getTopPodcasts()).toEqual([]);
    });
  });

  describe('getPodcastDetail', () => {
    it('combines the lookup (episodes) with the top feed (description)', async () => {
      const detail = await repository.getPodcastDetail(fixtures.joeBuddenId);

      expect(http.getJson).toHaveBeenCalledWith(lookupUrl(fixtures.joeBuddenId));
      expect(detail?.podcast.title).toBe('The Joe Budden Podcast');
      expect(detail?.podcast.summary).not.toBe('');
      expect(detail?.podcast.imageUrl).toContain('600x600');
      expect(detail?.episodeCount).toBe(788);
      expect(detail?.episodes).toHaveLength(5);
    });

    it('maps episodes with id, date, duration and audio URL', async () => {
      const detail = await repository.getPodcastDetail(fixtures.joeBuddenId);
      const [first] = detail?.episodes ?? [];

      expect(first).toMatchObject({
        id: '1000807819628',
        title: 'Episode 990 | "Wallahi"',
        publishedAt: '2026-12-16T10:00:00Z',
        durationMs: 10896000,
        audioUrl: expect.stringMatching(/^https:\/\//),
      });
    });

    it('keeps safe HTML in descriptions and removes scripts', async () => {
      const detail = await repository.getPodcastDetail(fixtures.joeBuddenId);
      const episode = detail?.episodes.find(({ id }) => id === fixtures.htmlEpisodeId);

      expect(episode?.descriptionHtml).toContain('<strong>HTML</strong>');
      expect(episode?.descriptionHtml).toContain('href="https://example.com"');
      expect(episode?.descriptionHtml).toContain('target="_blank" rel="noopener noreferrer"');
      expect(episode?.descriptionHtml).not.toContain('<script');
      expect(episode?.descriptionHtml).not.toContain('__xss');
    });

    it('escapes plain text descriptions and keeps their line breaks', async () => {
      const detail = await repository.getPodcastDetail(fixtures.joeBuddenId);
      const episode = detail?.episodes.find(({ id }) => id === fixtures.plainTextEpisodeId);

      expect(episode?.descriptionHtml).toContain('<br />');
      expect(episode?.descriptionHtml).toContain('980&#39;s');
      expect(episode?.descriptionHtml).not.toMatch(/\n/);
    });

    it('resolves null when the podcast does not exist', async () => {
      expect(await repository.getPodcastDetail('404')).toBeNull();
    });

    it('rejects when the API fails', async () => {
      const failing = new ItunesPodcastRepository({
        http: { getJson: async () => Promise.reject(new Error('boom')) },
        sanitizer: xssHtmlSanitizer,
        baseUrl: BASE_URL,
      });

      expect(failing.getPodcastDetail(fixtures.joeBuddenId)).rejects.toThrow('boom');
    });
  });
});
