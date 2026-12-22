'use client';

import { useNavigation } from '../../context/NavigationContext';
import { Spinner } from '../Spinner/Spinner';
import styles from './NavigationIndicator.module.css';

export const NavigationIndicator = () => {
  const { isNavigating } = useNavigation();

  return (
    <span className={styles.slot} role="status" aria-live="polite">
      {isNavigating ? (
        <span data-testid="navigation-indicator">
          <Spinner label="Loading page" />
        </span>
      ) : null}
    </span>
  );
};
