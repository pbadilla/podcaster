'use client';

import { usePodcastCatalog } from '../../context/PodcastCatalogContext';
import { Badge } from '../Badge/Badge';
import { PodcastGrid } from '../PodcastGrid/PodcastGrid';
import { RouteReady } from '../RouteReady/RouteReady';
import { SearchInput } from '../SearchInput/SearchInput';
import { PodcastGridSkeleton } from '../Skeleton/Skeleton';
import { StatusMessage } from '../StatusMessage/StatusMessage';
import utilities from '../../styles/utilities.module.css';
import styles from './PodcastCatalog.module.css';

export const PodcastCatalog = () => {
  const { status, filteredPodcasts, filter, setFilter } = usePodcastCatalog();

  if (status === 'loading') return <PodcastGridSkeleton />;

  return (
    <section className={styles.catalog} aria-labelledby="catalog-title">
      <h1 id="catalog-title" className={utilities.visuallyHidden}>
        Top 100 music podcasts
      </h1>
      <div className={styles.toolbar}>
        <Badge value={filteredPodcasts.length} label={`${filteredPodcasts.length} podcasts`} />
        <SearchInput
          value={filter}
          onChange={setFilter}
          placeholder="Filter podcasts..."
          label="Filter podcasts by title or author"
        />
      </div>

      {status === 'error' ? (
        <StatusMessage title="Podcasts could not be loaded. Please try again later." />
      ) : filteredPodcasts.length === 0 ? (
        <StatusMessage title={`No podcasts match “${filter}”.`} />
      ) : (
        <PodcastGrid podcasts={filteredPodcasts} />
      )}
      <RouteReady />
    </section>
  );
};
