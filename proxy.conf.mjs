// Local stand-in for api/nasa.ts: forwards /api/nasa/* and adds the key from .env.local.
try {
  process.loadEnvFile('.env.local');
} catch {
  // No file: the key may come from the environment.
}

const key = process.env.NASA_API_KEY || 'DEMO_KEY';

/** Forwards to `target`, replacing the local prefix with `path` and adding the key. */
const forward = (prefix, target, path = '') => ({
  target,
  changeOrigin: true,
  secure: true,
  rewrite: (requested) => {
    const url = new URL(requested, 'http://localhost');
    url.pathname = url.pathname.replace(prefix, path);
    url.searchParams.set('api_key', key);
    return url.pathname + url.search;
  },
});

// The first matching entry wins, so the specific one goes first.
export default {
  '/api/nasa/apod': forward(
    '/api/nasa/apod',
    'https://science.nasa.gov',
    '/wp-json/wp/v2/apod-basic',
  ),
  '/api/nasa': forward('/api/nasa', 'https://api.nasa.gov'),
};
