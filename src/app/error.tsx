'use client';

import { useEffect } from 'react';
import { StatusMessage } from '@/ui/components/StatusMessage/StatusMessage';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusMessage title="Something went wrong.">
      <button type="button" onClick={reset}>
        Try again
      </button>
    </StatusMessage>
  );
}
