import { describe, expect, it, mock } from 'bun:test';
import { CorsProxyHttpClient } from './corsProxyHttpClient';
import type { HttpClient } from './httpClient';

describe('CorsProxyHttpClient', () => {
  it('sends the request through the proxy with the target URL encoded', async () => {
    const getJson = mock(async () => ({ ok: true }));
    const inner = { getJson } as unknown as HttpClient;
    const client = new CorsProxyHttpClient(inner, 'https://proxy.test/raw?url=');

    const body = await client.getJson('https://itunes.apple.com/lookup?id=1&media=podcast');

    expect(body).toEqual({ ok: true });
    expect(getJson).toHaveBeenCalledWith(
      'https://proxy.test/raw?url=https%3A%2F%2Fitunes.apple.com%2Flookup%3Fid%3D1%26media%3Dpodcast',
    );
  });
});
