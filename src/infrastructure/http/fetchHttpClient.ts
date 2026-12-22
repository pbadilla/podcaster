import { HttpError, type HttpClient } from './httpClient';

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

export class FetchHttpClient implements HttpClient {
  constructor(private readonly fetchFn: FetchFn = (input, init) => fetch(input, init)) {}

  async getJson<T>(url: string): Promise<T> {
    const response = await this.fetchFn(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new HttpError(url, response.status);
    return (await response.json()) as T;
  }
}
