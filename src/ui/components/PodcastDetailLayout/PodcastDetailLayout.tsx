import type { ReactNode } from 'react';
import { PodcastSidebar } from '../PodcastSidebar/PodcastSidebar';
import styles from './PodcastDetailLayout.module.css';

export const PodcastDetailLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.layout}>
      <PodcastSidebar />
      <div className={styles.main}>{children}</div>
    </div>
  );
};
