import type { Metadata, Viewport } from 'next';
import { NavigationProvider } from '@/ui/context/NavigationContext';
import { Header } from '@/ui/components/Header/Header';
import styles from './layout.module.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Podcaster', template: '%s | Podcaster' },
  description: 'Browse and listen to the top 100 music podcasts from Apple Podcasts.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2a6db0',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>
        <NavigationProvider>
          <Header />
          <main className={styles.main}>{children}</main>
        </NavigationProvider>
      </body>
    </html>
  );
}
