export type LoadResult<T> =
  { status: 'success'; data: T } | { status: 'not-found' } | { status: 'unavailable' };
