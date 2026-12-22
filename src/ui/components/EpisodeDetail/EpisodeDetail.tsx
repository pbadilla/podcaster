'use client';

import { useEpisode } from '../../hooks/useEpisode';
import { AppLink } from '../AppLink/AppLink';
import { AudioPlayer } from '../AudioPlayer/AudioPlayer';
import { Card } from '../Card/Card';
import { RouteReady } from '../RouteReady/RouteReady';
import { EpisodesSkeleton } from '../Skeleton/Skeleton';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import styles from './EpisodeDetail.module.css';

export const EpisodeDetail = ({ episodeId }: { episodeId: string }) => {
  const { status, detail, episode } = useEpisode(episodeId);

  if (status === 'loading') return <EpisodesSkeleton />;

  if (!episode) {
    return (
      <>
        <StatusMessage title={detail ? 'Episode not found.' : 'Podcast not found.'}>
          {detail ? (
            <AppLink href={`/podcast/${detail.podcast.id}`}>Back to {detail.podcast.title}</AppLink>
          ) : (
            <AppLink href="/">Back to the podcast list</AppLink>
          )}
        </StatusMessage>
        <RouteReady />
      </>
    );
  }

  return (
    <Card as="article" className={styles.episode} data-testid="episode-detail">
      <h1 className={styles.title}>{episode.title}</h1>
      <div
        className={styles.description}
        data-testid="episode-description"
        dangerouslySetInnerHTML={{ __html: episode.descriptionHtml }}
      />
      <hr className={styles.divider} />
      <AudioPlayer src={episode.audioUrl} title={episode.title} />
      <RouteReady />
    </Card>
  );
};
