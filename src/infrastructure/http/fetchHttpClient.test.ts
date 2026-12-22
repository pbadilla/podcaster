import { describe, expect, it, mock } from 'bun:test';
import { FetchHttpClient } from './fetchHttpClient';
import { HttpError } from './httpClient';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('FetchHttpClient', () => {
  it('GETs the URL asking for JSON and returns the parsed body', async () => {
    const fetchFn = mock(async () => jsonResponse({ hello: 'world' }));
    const client = new FetchHttpClient(fetchFn);

    const body = await client.getJson<{ hello: string }>('https://api.test/resource');

    expect(body).toEqual({ hello: 'world' });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn).toHaveBeenCalledWith('https://api.test/resource', {
      headers: { Accept: 'application/json' },
    });
  });

  it('throws an HttpError with URL and status when the response is not ok', async () => {
    const client = new FetchHttpClient(async () => jsonResponse({}, 503));

    const request = client.getJson('https://api.test/down');

    expect(request).rejects.toBeInstanceOf(HttpError);
    expect(request).rejects.toMatchObject({ url: 'https://api.test/down', status: 503 });
  });

  it('propagates network errors', async () => {
    const client = new FetchHttpClient(async () => {
      throw new TypeError('Failed to fetch');
    });

    expect(client.getJson('https://api.test/offline')).rejects.toThrow('Failed to fetch');
  });
});
