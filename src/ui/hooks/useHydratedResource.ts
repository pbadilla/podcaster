'use client';

import { useEffect, useState } from 'react';
import type { LoadResult } from '@/core/shared/loadResult';

export type ResourceStatus = 'loading' | 'success' | 'not-found' | 'error';

export interface ResourceState<T> {
  status: ResourceStatus;
  data: T | null;
}

interface HydratedResourceOptions<T> {
  initial: LoadResult<T>;
  remember: (data: T) => void;
  load: () => Promise<T | null>;
}

function initialState<T>(initial: LoadResult<T>): ResourceState<T> {
  switch (initial.status) {
    case 'success':
      return { status: 'success', data: initial.data };
    case 'not-found':
      return { status: 'not-found', data: null };
    case 'unavailable':
      return { status: 'loading', data: null };
  }
}

export function useHydratedResource<T>({
  initial,
  remember,
  load,
}: HydratedResourceOptions<T>): ResourceState<T> {
  const [state, setState] = useState<ResourceState<T>>(() => initialState(initial));

  useEffect(() => {
    if (initial.status === 'success') {
      remember(initial.data);
      return;
    }
    if (initial.status === 'not-found') return;

    let active = true;
    load()
      .then((data) => {
        if (!active) return;
        setState(data ? { status: 'success', data } : { status: 'not-found', data: null });
      })
      .catch((error: unknown) => {
        console.error('[podcasts] could not load data in the browser', error);
        if (active) setState({ status: 'error', data: null });
      });

    return () => {
      active = false;
    };
  }, [initial, remember, load]);

  return state;
}
