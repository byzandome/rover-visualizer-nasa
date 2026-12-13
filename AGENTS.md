# Agent guide

Rover Visualizer is a space dashboard built on NASA open data: Mars rover photos, near-Earth
asteroids, space weather, Earth imagery and the Astronomy Picture of the Day. It is a static
Angular app plus one Vercel function, and it is not affiliated with NASA.

## Ground rules

- **Never install anything globally.** Libraries go in `package.json`; runtimes and CLIs go in
  `mise.toml` and run through `mise x -- <command>`.
- **Never commit, push or deploy unless the user asks for it.** This overrides any skill that says
  otherwise, including `ub-mode` ("push to the main line") and `deploy-to-vercel`.
- Stage files by name. Do not use `git add .`.
- The NASA API key lives in `.env.local` and in Vercel environment variables. It must never reach
  the browser bundle, a fixture or a commit.
- Code, comments, UI copy, commit messages and docs are written in English.

## Commands

```bash
mise install              # Node, agent-browser and the Vercel CLI, scoped to this project
mise x -- npm install
mise x -- npm start       # http://localhost:4200, proxying /api/nasa with the key in .env.local
mise x -- npm test        # Angular unit tests (Vitest) plus the proxy tests
mise x -- npm run lint    # angular-eslint and a type check of api/ and server/
mise x -- npm run build
mise x -- npm run format
```

Run lint, tests and build before calling a change done.

## Stack

Angular 22 (standalone, zoneless, signals, Signal Forms, `httpResource`/`rxResource`), Tailwind
CSS 4, Vitest, TypeScript 6. No component library and no chart library.

## Layout

```
src/app/core/models    Domain types and the rover/camera catalogue
src/app/core/data      One adapter per source: a request builder and a pure parser
src/app/core/stores    Favorites and saved searches, mirrored to localStorage
src/app/features       One folder per route, lazy loaded
src/app/shared/ui      Reusable components (photo grid, viewer, radar, state view)
src/testing/fixtures   Real API responses used by the parser tests
server/nasa-proxy.ts   Proxy logic: allow list, key injection, caching, redaction
api/nasa.ts            Vercel function wrapping the proxy
proxy.conf.mjs         Dev server equivalent of the proxy
```

## Conventions

- Follow the `angular-developer` skill. File names follow the current style: `gallery.ts`,
  `gallery.html`, class `Gallery`, no `.component` suffix.
- Services use `@Service()`. State is signals; derive with `computed` or `linkedSignal`.
- The URL is the source of truth for gallery filters (`?sol=&date=&camera=`).
- Every data view handles loading, empty and error with a retry (`app-state-view`). One failing
  source must never blank the whole page.
- Write the failing test first. Parsers are tested against fixtures, not the network.
- Date-only strings (`2021-02-18`) are calendar days: do **not** format them with a `'UTC'` time
  zone, it shifts them a day back. Full ISO timestamps are formatted in UTC.

## Data sources

| Data                | Source                                                               | Notes                                                                                                                |
| ------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Curiosity           | `mars.nasa.gov/api/v1/raw_image_items/`                              | Undocumented. No key, open CORS.                                                                                     |
| Perseverance        | `mars.nasa.gov/rss/api/`                                             | Undocumented. Filter sols with a range; `sol=` ignores paging.                                                       |
| Spirit, Opportunity | `images-api.nasa.gov/search`                                         | Library search; no sol or camera.                                                                                    |
| Asteroids           | NeoWs through `/api/nasa`                                            | Its responses echo the key, so the proxy redacts it.                                                                 |
| Space weather       | DONKI `notifications` through `/api/nasa`                            | The `FLR` endpoint answered 404 in December 2026.                                                                    |
| Earth               | EPIC through `/api/nasa`, images from `epic.gsfc.nasa.gov`           |                                                                                                                      |
| Picture of the day  | `science.nasa.gov/wp-json/wp/v2/apod-basic` through `/api/nasa/apod` | HTML fields; originals are several MB, so use the `dynamicimage` rendition. Cached until the next New York midnight. |

The old `api.nasa.gov/mars-photos` API no longer exists. Do not reintroduce it.

`mars.nasa.gov` answers 403 to headless browsers. In automated browser checks, mock those requests
with data built from the fixtures (`agent-browser network route ... --body ... --allow-origin`);
do not disguise the browser. Check live Mars data in a regular browser.

A new `/api/nasa` endpoint needs its pattern and cache time in `ROUTES` in `server/nasa-proxy.ts`,
plus a test.

## Design system

Dark, deep space, glass. Tokens live in `@theme` in `src/styles.css`.

- Surfaces: `glass` (blurred) for a few large panels, `tile` (no blur) for anything repeated.
- Each module sets `--accent`: rust for Mars, ion cyan for asteroids, solar yellow for space
  weather, terra blue for Earth. Chart marks use `near` and `danger`, validated for colour vision
  deficiencies; keep the ring on hazardous objects so colour is not the only cue.
- Type: Michroma for headings, Instrument Sans for everything else.
- Sentence case. No all-caps eyebrow labels.
- WCAG 2.2 AA: visible focus, 44px targets, reduced motion and reduced transparency respected.

## Skills

Installed in `.claude/skills` and pinned in `skills-lock.json`.

| Skill                                                       | Use it for                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| `angular-developer`, `angular-new-app`                      | Any Angular code                                                          |
| `frontend-design`, `ui-taste`                               | Visual design decisions                                                   |
| `web-design-guidelines`, `accessibility`, `core-web-vitals` | Reviews before shipping                                                   |
| `agent-browser`                                             | Driving the running app (the CLI comes from `mise.toml`)                  |
| `deploy-to-vercel`                                          | Deploying, only when asked                                                |
| `ub-mode`                                                   | TDD and small changes; its push step and external tools do not apply here |

## Commits

[Conventional Commits](https://www.conventionalcommits.org), enforced by commitlint:
`feat: add rover comparison`. Husky runs lint-staged on `pre-commit`, commitlint on `commit-msg`,
and tests plus build on `pre-push`.
