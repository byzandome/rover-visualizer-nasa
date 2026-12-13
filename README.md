# Space

[![Space: the Earth right now, the asteroids passing by and the rovers on Mars](public/og.png)](https://space.zandome.dev)

What is happening around our planet right now? Space answers with NASA open data: which asteroids
are passing by this week, what the Sun has been throwing at us, how the Earth looked from deep space
and what the rovers are seeing on Mars.

**[Explore it live at space.zandome.dev](https://space.zandome.dev)**

[![The Space overview: a line-art Earth with its day and night, and the asteroids passing by this week](.github/assets/header.png)](https://space.zandome.dev)

## What you can do

- **See the Earth as it is now.** Turn the globe to follow the line between day and night, spot the
  city lights on the dark side and read the solar time on each meridian.
- **Watch the asteroids go by.** The week's close approaches surround the globe. Pick one to learn
  when it passes, how far away, how fast and how big it is, then open its orbit at JPL. The
  potentially hazardous ones are marked, and a radar and a table compare them all.
- **Look back from 1.5 million kilometres.** Browse the whole sunlit side of the planet, day by day,
  as photographed by the EPIC camera aboard DSCOVR.
- **Check the Sun's mood.** Follow the last 30 days of solar flares, coronal mass ejections and
  geomagnetic storms, with the full NASA notification for each.
- **Walk on Mars through its rovers.** See the latest photos from Perseverance and Curiosity, search
  them by sol, date or camera, or dig into the archives of Spirit and Opportunity. Opportunity was
  built for 90 days and drove for more than 14 years.
- **Keep what you find.** Save favorite photos and searches, share a picture or download the
  original.

Every visit also brings NASA's Astronomy Picture of the Day.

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
