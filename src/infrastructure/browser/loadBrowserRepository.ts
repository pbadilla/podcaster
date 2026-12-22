import type { PodcastRepository } from '@/core/podcast/podcastRepository';

let repository: Promise<PodcastRepository> | null = null;

export function loadBrowserRepository(): Promise<PodcastRepository> {
  repository ??= import('./createBrowserRepository').then((module) =>
    module.createBrowserRepository(),
  );
  return repository;
}
