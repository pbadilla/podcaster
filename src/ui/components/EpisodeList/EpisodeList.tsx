'use client';

import { formatDate, formatDuration } from '@/core/shared/format';
import { usePodcastDetail } from '../../context/PodcastDetailContext';
import { AppLink } from '../AppLink/AppLink';
import { Card } from '../Card/Card';
import { RouteReady } from '../RouteReady/RouteReady';
import { EpisodesSkeleton } from '../Skeleton/Skeleton';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import styles from './EpisodeList.module.css';

export const EpisodeList = () => {
  const { status, detail } = usePodcastDetail();

  if (status === 'loading') return <EpisodesSkeleton />;
  if (!detail) {
    return (
      <>
        <StatusMessage
          title={status === 'not-found' ? 'Podcast not found.' : 'Episodes could not be loaded.'}
        >
          <AppLink href="/">Back to the podcast list</AppLink>
        </StatusMessage>
        <RouteReady />
      </>
    );
  }

  const { podcast, episodes, episodeCount } = detail;

  return (
    <section className={styles.episodes} aria-labelledby="episodes-title">
      <Card className={styles.counter}>
        <h1 id="episodes-title" className={styles.counterTitle} data-testid="episode-count">
          Episodes: {episodeCount}
        </h1>
      </Card>

      <Card className={styles.tableCard}>
        <table className={styles.table} role="table">
          <thead className={styles.head}>
            <tr role="row">
              <th scope="col" role="columnheader">
                Title
              </th>
              <th scope="col" role="columnheader" className={styles.numeric}>
                Date
              </th>
              <th scope="col" role="columnheader" className={styles.numeric}>
                Duration
              </th>
            </tr>
          </thead>
          <tbody>
            {episodes.map((episode) => (
              <tr key={episode.id} role="row" className={styles.row} data-testid="episode-row">
                <td role="cell" className={styles.titleCell}>
                  <AppLink href={`/podcast/${podcast.id}/episode/${episode.id}`}>
                    {episode.title}
                  </AppLink>
                </td>
                <td role="cell" className={styles.numeric}>
                  <time dateTime={episode.publishedAt}>{formatDate(episode.publishedAt)}</time>
                </td>
                <td role="cell" className={styles.numeric}>
                  {formatDuration(episode.durationMs)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <RouteReady />
    </section>
  );
};
