import styles from './Spinner.module.css';

export const Spinner = ({ label }: { label: string }) => {
  return (
    <span className={styles.spinner} role="img" aria-label={label}>
      <span className={styles.dot} />
    </span>
  );
};
