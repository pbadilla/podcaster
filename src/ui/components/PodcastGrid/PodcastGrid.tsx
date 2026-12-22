import { EAGER_IMAGES_COUNT } from '@/config/constants';
import type { Podcast } from '@/core/podcast/podcast';
import { PodcastCard } from '../PodcastCard/PodcastCard';
import styles from './PodcastGrid.module.css';

export const PodcastGrid = ({ podcasts }: { podcasts: Podcast[] }) => {
  return (
    <ul className={styles.grid}>
      {podcasts.map((podcast, index) => (
        <li key={podcast.id} className={styles.item}>
          <PodcastCard podcast={podcast} eager={index < EAGER_IMAGES_COUNT} />
        </li>
      ))}
    </ul>
  );
};
