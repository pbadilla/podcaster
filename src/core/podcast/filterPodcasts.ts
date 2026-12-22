import type { Podcast } from './podcast';

const normalize = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase().trim();

export function filterPodcasts(podcasts: readonly Podcast[], query: string): Podcast[] {
  const term = normalize(query);
  if (!term) return [...podcasts];
  return podcasts.filter(
    (podcast) =>
      normalize(podcast.title).includes(term) || normalize(podcast.author).includes(term),
  );
}
