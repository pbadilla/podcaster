import { join } from 'node:path';

const port = Number(process.env.MOCK_ITUNES_PORT ?? 4010);
const lookupDelayMs = Number(process.env.MOCK_LOOKUP_DELAY_MS ?? 0);
const failingIds = new Set((process.env.MOCK_SERVER_FAILING_IDS ?? '4242').split(','));
const fixturesDir = join(import.meta.dir, '..', 'test', 'fixtures', 'itunes');

const json = (body: unknown, status = 200) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });

async function itunes(url: URL, { viaProxy }: { viaProxy: boolean }): Promise<Response> {
  if (url.pathname === '/us/rss/toppodcasts/limit=100/genre=1310/json') {
    return json(await Bun.file(join(fixturesDir, 'top-podcasts.json')).text());
  }

  if (url.pathname === '/lookup') {
    const id = (url.searchParams.get('id') ?? '').replace(/\D/g, '');
    if (!viaProxy && failingIds.has(id)) return json({ error: 'Simulated failure' }, 500);
    if (lookupDelayMs > 0) await Bun.sleep(lookupDelayMs);
    const file = Bun.file(join(fixturesDir, `lookup-${id}.json`));
    return (await file.exists()) ? json(await file.text()) : json({ resultCount: 0, results: [] });
  }

  return json({ error: 'Not found' }, 404);
}

const server = Bun.serve({
  port,
  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/proxy') {
      const target = url.searchParams.get('url');
      return target ? itunes(new URL(target), { viaProxy: true }) : json({ error: 'url?' }, 400);
    }
    return itunes(url, { viaProxy: false });
  },
});

console.info(`[mock-itunes] listening on ${server.url} (lookup delay ${lookupDelayMs}ms)`);
