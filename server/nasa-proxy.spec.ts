import { describe, expect, it, vi } from 'vitest';
import { handleNasaRequest } from './nasa-proxy.js';

const KEY = 'secret-key';
const call = (query: string, fetcher = vi.fn(async () => new Response('[]')), key: string = KEY) =>
  handleNasaRequest(new Request(`https://app.test/api/nasa?${query}`), key, fetcher);

describe('NASA proxy', () => {
  it('reads the picture of the day from science.nasa.gov with the key', async () => {
    const fetcher = vi.fn(async () => new Response('[]'));
    expect((await call('path=apod&per_page=1', fetcher)).status).toBe(200);
    const url = new URL(String((fetcher.mock.calls[0] as unknown[])[0]));
    expect(url.origin + url.pathname).toBe('https://science.nasa.gov/wp-json/wp/v2/apod-basic');
    expect(url.searchParams.get('per_page')).toBe('1');
    expect(url.searchParams.get('api_key')).toBe(KEY);
  });

  it('adds the key on the server and drops unknown parameters', async () => {
    const fetcher = vi.fn(async () => new Response('[]'));
    const response = await call(
      'path=neo/rest/v1/feed&start_date=2026-12-13&api_key=attacker&foo=1',
      fetcher,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('s-maxage');
    const url = new URL(String((fetcher.mock.calls[0] as unknown[])[0]));
    expect(url.origin + url.pathname).toBe('https://api.nasa.gov/neo/rest/v1/feed');
    expect(url.searchParams.getAll('api_key')).toEqual([KEY]);
    expect(url.searchParams.has('foo')).toBe(false);
  });

  it('also reads the path from the URL, before any rewrite', async () => {
    const fetcher = vi.fn(async () => new Response('[]'));
    const request = new Request('https://app.test/api/nasa/EPIC/api/natural');
    expect((await handleNasaRequest(request, KEY, fetcher)).status).toBe(200);
    expect(String((fetcher.mock.calls[0] as unknown[])[0])).toContain('/EPIC/api/natural?');
  });

  it('refuses paths outside the allow list', async () => {
    const fetcher = vi.fn(async () => new Response('[]'));
    for (const path of [
      'planetary/earth',
      'planetary/apod',
      'apod/../secret',
      '//evil.test/x',
      '',
    ]) {
      expect((await call(`path=${encodeURIComponent(path)}`, fetcher)).status).toBe(404);
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('never echoes the key back', async () => {
    const fetcher = vi.fn(async () => new Response(`{"self":"http://x?api_key=${KEY}"}`));
    const body = await (await call('path=neo/rest/v1/feed', fetcher)).text();
    expect(body).not.toContain(KEY);
  });

  it('does not cache failures', async () => {
    const failing = vi.fn(async () => new Response('boom', { status: 503 }));
    const response = await call('path=EPIC/api/natural', failing);
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');

    const offline = vi.fn(async (): Promise<Response> => {
      throw new Error(`connect failed for ${KEY}`);
    });
    const down = await call('path=EPIC/api/natural', offline);
    expect(down.status).toBe(502);
    expect(await down.text()).not.toContain(KEY);
  });

  it('keeps the picture of the day until the next New York midnight', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-13T18:00:00Z'));
    const answer = (date: string) => vi.fn(async () => new Response(`[{"date":"${date}"}]`));
    const cacheOf = async (date: string) =>
      (await call('path=apod&per_page=1', answer(date))).headers.get('cache-control');

    // 13:00 in New York: eleven hours to go.
    expect(await cacheOf('2026-12-13')).toContain('s-maxage=39600');
    // Yesterday's entry means today's is not out yet, so look again soon.
    expect(await cacheOf('2026-12-12')).toContain('s-maxage=900');
    vi.useRealTimers();
  });

  it('reports a missing key', async () => {
    expect((await call('path=EPIC/api/natural', undefined, '')).status).toBe(500);
  });
});
