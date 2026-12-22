import { AppLink } from '../AppLink/AppLink';
import { NavigationIndicator } from '../NavigationIndicator/NavigationIndicator';
import styles from './Header.module.css';

export const Header = () => {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <AppLink href="/" className={styles.brand}>
          Podcaster
        </AppLink>
        <NavigationIndicator />
      </div>
    </header>
  );
};
