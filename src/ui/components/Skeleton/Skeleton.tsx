import type { CSSProperties } from 'react';
import styles from './Skeleton.module.css';

interface SkeletonProps {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  round?: boolean;
}

export const Skeleton = ({ width = '100%', height = '1rem', round = false }: SkeletonProps) => {
  return (
    <span
      aria-hidden
      className={round ? `${styles.skeleton} ${styles.round}` : styles.skeleton}
      style={{ width, height }}
    />
  );
};

export const PodcastGridSkeleton = () => {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="Loading podcasts">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={styles.card}>
          <Skeleton width="var(--podcast-image-size)" height="var(--podcast-image-size)" round />
          <Skeleton width="80%" />
          <Skeleton width="50%" height="0.75rem" />
        </div>
      ))}
    </div>
  );
};

export const SidebarSkeleton = () => {
  return (
    <div className={styles.panel} aria-busy="true" aria-label="Loading podcast">
      <Skeleton height="12rem" />
      <Skeleton width="70%" />
      <Skeleton width="40%" />
      <Skeleton height="4rem" />
    </div>
  );
};

export const EpisodesSkeleton = () => {
  return (
    <div className={styles.stack} aria-busy="true" aria-label="Loading episodes">
      <div className={styles.panel}>
        <Skeleton width="10rem" height="1.5rem" />
      </div>
      <div className={styles.panel}>
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} height="1.25rem" />
        ))}
      </div>
    </div>
  );
};

export const PodcastDetailSkeleton = () => {
  return (
    <div className={styles.detail}>
      <SidebarSkeleton />
      <EpisodesSkeleton />
    </div>
  );
};
