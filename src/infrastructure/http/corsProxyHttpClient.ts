import type { HttpClient } from './httpClient';

export class CorsProxyHttpClient implements HttpClient {
  constructor(
    private readonly inner: HttpClient,
    private readonly proxyUrl: string,
  ) {}

  getJson<T>(url: string): Promise<T> {
    return this.inner.getJson<T>(`${this.proxyUrl}${encodeURIComponent(url)}`);
  }
}
