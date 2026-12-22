import Image from 'next/image';
import type { Podcast } from '@/core/podcast/podcast';
import { AppLink } from '../AppLink/AppLink';
import styles from './PodcastCard.module.css';

interface PodcastCardProps {
  podcast: Podcast;
  eager?: boolean;
}

export const PodcastCard = ({ podcast, eager = false }: PodcastCardProps) => {
  return (
    <AppLink href={`/podcast/${podcast.id}`} className={styles.card} data-testid="podcast-card">
      <Image
        className={styles.image}
        src={podcast.imageUrl}
        alt=""
        width={100}
        height={100}
        sizes="100px"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
      />
      <h2 className={styles.title}>{podcast.title}</h2>
      <p className={styles.author}>Author: {podcast.author}</p>
    </AppLink>
  );
};
