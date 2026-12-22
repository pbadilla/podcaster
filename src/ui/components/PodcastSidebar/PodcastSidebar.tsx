'use client';

import Image from 'next/image';
import { usePodcastDetail } from '../../context/PodcastDetailContext';
import { AppLink } from '../AppLink/AppLink';
import { Card } from '../Card/Card';
import { SidebarSkeleton } from '../Skeleton/Skeleton';
import styles from './PodcastSidebar.module.css';

export const PodcastSidebar = () => {
  const { status, detail } = usePodcastDetail();
  if (!detail) return status === 'loading' ? <SidebarSkeleton /> : null;

  const { podcast } = detail;
  const podcastHref = `/podcast/${podcast.id}`;

  return (
    <Card as="aside" className={styles.sidebar} aria-label="Podcast" data-testid="podcast-sidebar">
      <AppLink href={podcastHref} className={styles.imageLink} aria-label={podcast.title}>
        <Image
          className={styles.image}
          src={podcast.imageUrl}
          alt={podcast.title}
          width={170}
          height={170}
          sizes="(min-width: 768px) 170px, 140px"
          loading="eager"
          fetchPriority="high"
        />
      </AppLink>

      <div className={styles.section}>
        <AppLink href={podcastHref} className={styles.title}>
          {podcast.title}
        </AppLink>
        <AppLink href={podcastHref} className={styles.author}>
          by {podcast.author}
        </AppLink>
      </div>

      {podcast.summary ? (
        <div className={styles.section}>
          <p className={styles.descriptionLabel}>Description:</p>
          <p className={styles.description}>{podcast.summary}</p>
        </div>
      ) : null}
    </Card>
  );
};
