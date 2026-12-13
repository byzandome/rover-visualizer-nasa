import { newYorkClock } from '../src/app/core/data/apod-schedule.js';

const API = 'https://api.nasa.gov/';
const APOD = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic';

interface Route {
  pattern: RegExp;
  /** How long the CDN may keep a successful answer, in seconds. */
  maxAge: number | ((body: string) => number);
  /** Upstream URL, when it is not the same path on api.nasa.gov. */
  target?: string;
}

/** Until the next publication, or a short while if today's entry is not out yet. */
function apodMaxAge(body: string): number {
  const { day, secondsLeft } = newYorkClock(new Date());
  return body.includes(`"date":"${day}"`) ? secondsLeft : 900;
}

const ROUTES: Route[] = [
  { pattern: /^apod$/, maxAge: apodMaxAge, target: APOD },
  { pattern: /^neo\/rest\/v1\/feed$/, maxAge: 3600 },
  { pattern: /^DONKI\/notifications$/, maxAge: 900 },
  { pattern: /^EPIC\/api\/natural(\/date\/\d{4}-\d{2}-\d{2})?$/, maxAge: 3600 },
];

const PARAMS = ['per_page', 'start_date', 'end_date', 'startDate', 'endDate', 'type'];

function fail(status: number, message: string): Response {
  return Response.json({ error: message }, { status, headers: { 'cache-control': 'no-store' } });
}

export async function handleNasaRequest(
  request: Request,
  key: string | undefined,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  if (request.method !== 'GET') return fail(405, 'Method not allowed');
  if (!key) return fail(500, 'NASA_API_KEY is not configured');

  const { pathname, searchParams: incoming } = new URL(request.url);
  // The rewrite in vercel.json sends `path`; keep the URL as a fallback.
  const path = incoming.get('path') ?? pathname.replace(/^\/api\/nasa\/?/, '');
  const route = ROUTES.find(({ pattern }) => pattern.test(path));
  if (!route) return fail(404, 'Unknown NASA endpoint');

  const target = new URL(route.target ?? new URL(path, API));
  for (const name of PARAMS) {
    const value = incoming.get(name);
    if (value !== null) target.searchParams.set(name, value);
  }
  target.searchParams.set('api_key', key);

  try {
    const upstream = await fetcher(target.href, { signal: AbortSignal.timeout(25_000) });
    // NeoWs repeats the key inside its pagination links.
    const body = (await upstream.text()).replaceAll(key, 'DEMO_KEY');
    const maxAge = typeof route.maxAge === 'number' ? route.maxAge : route.maxAge(body);
    return new Response(body, {
      status: upstream.status,
      headers: {
        'content-type': upstream.headers.get('content-type') ?? 'application/json',
        'cache-control': upstream.ok
          ? `public, max-age=60, s-maxage=${maxAge}, stale-while-revalidate=86400`
          : 'no-store',
      },
    });
  } catch {
    // The error message can contain the request URL, so it is not forwarded.
    return fail(502, 'NASA did not answer');
  }
}
