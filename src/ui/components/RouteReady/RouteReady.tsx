'use client';

import { useEffect } from 'react';
import { useNavigation } from '../../context/NavigationContext';

export const RouteReady = () => {
  const { completeNavigation } = useNavigation();

  useEffect(() => {
    completeNavigation();
  }, [completeNavigation]);

  return null;
};
