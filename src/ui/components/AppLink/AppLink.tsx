'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useNavigation } from '../../context/NavigationContext';

type AppLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

export const AppLink = ({ href, onNavigate, ...props }: AppLinkProps) => {
  const { startNavigation } = useNavigation();

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        onNavigate?.(event);
        if (href !== window.location.pathname) startNavigation();
      }}
      {...props}
    />
  );
};
