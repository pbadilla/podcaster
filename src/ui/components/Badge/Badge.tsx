import styles from './Badge.module.css';

export const Badge = ({ value, label }: { value: number; label: string }) => {
  return (
    <span className={styles.badge} aria-label={label} data-testid="podcast-count">
      {value}
    </span>
  );
};
