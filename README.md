# Space

A space dashboard built on NASA open data: the Earth first, then the planets around it.
Minimal and flat, in dark or light, in English or Spanish. Its home is [space.zandome.dev](https://space.zandome.dev).

## What is in it

- **Overview**: a line-art globe you can turn and zoom (Ctrl or Command + scroll), with the current
  day and night, city lights, solar time on each meridian and the asteroids passing by this week.
- **Earth**: full-disc images from the EPIC camera aboard DSCOVR.
- **Asteroids**: near-Earth objects on a radar and a table.
- **Space weather**: solar events of the last 30 days.
- **Mars**: photos from Perseverance and Curiosity, plus the Spirit and Opportunity archives, with
  filters kept in the URL, a full-screen viewer, favorites and saved searches.

It also shows NASA's Astronomy Picture of the Day.

## Run it

Requires [mise](https://mise.jdx.dev). Nothing is installed globally.

```bash
mise install
mise x -- npm install
cp .env.example .env.local   # add your free key from https://api.nasa.gov
mise x -- npm start          # http://localhost:4200
```

| Command                   | What it does                                    |
| ------------------------- | ----------------------------------------------- |
| `mise x -- npm test`      | Unit tests, proxy tests and design system rules |
| `mise x -- npm run lint`  | Lint and type check                             |
| `mise x -- npm run build` | Production build                                |

## Deploy to Vercel

1. Import the repository in Vercel. `vercel.json` already sets the build and output.
2. Add the environment variable `NASA_API_KEY`.
3. Deploy. The key stays in the `api/nasa` function and never reaches the browser.
4. Add `space.zandome.dev` under **Settings → Domains** and create the DNS record Vercel shows.

## Stack

Angular 22, Tailwind CSS 4, three.js, Vitest and Vercel Functions. See [AGENTS.md](AGENTS.md) for
architecture, conventions, design system and data sources.

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Report vulnerabilities as
described in [SECURITY.md](SECURITY.md), never in a public issue.

## Credits

- Data and images: NASA/JPL-Caltech, CNEOS, CCMC, the DSCOVR EPIC team and NASA Earth Observatory
  (Black Marble). Each picture of the day keeps its author's credit.
- Coastlines: [Natural Earth](https://www.naturalearthdata.com), through `world-atlas`.

This is an independent project, not affiliated with or endorsed by NASA.

## License

[MIT](LICENSE). The licence covers the code in this repository, not the data or images it displays.
