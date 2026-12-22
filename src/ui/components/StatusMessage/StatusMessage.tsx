import type { ReactNode } from 'react';
import styles from './StatusMessage.module.css';

export const StatusMessage = ({ title, children }: { title: string; children?: ReactNode }) => {
  return (
    <div className={styles.message} role="status">
      <p className={styles.title}>{title}</p>
      {children}
    </div>
  );
};
