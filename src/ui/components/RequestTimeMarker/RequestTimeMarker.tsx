import { connection } from 'next/server';
import { Suspense } from 'react';

const Marker = async () => {
  await connection();
  return null;
};

export const RequestTimeMarker = () => {
  return (
    <Suspense fallback={null}>
      <Marker />
    </Suspense>
  );
};
