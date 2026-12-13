# Rover Visualizer

A space dashboard built on NASA open data, with a dark glass interface.

- **Mars**: live photos from Perseverance and Curiosity, plus the Spirit and Opportunity archives,
  with filters kept in the URL, a full-screen viewer, favorites and saved searches.
- **Asteroids**: near-Earth objects on a radar and a table.
- **Space weather**: solar events of the last 30 days.
- **Earth**: full-disc images from the EPIC camera.
- **Overview**: rover telemetry and the Astronomy Picture of the Day.

Independent project, not affiliated with or endorsed by NASA.

## Run it

Requires [mise](https://mise.jdx.dev). Nothing is installed globally.

```bash
mise install
mise x -- npm install
cp .env.example .env.local   # add your free key from https://api.nasa.gov
mise x -- npm start          # http://localhost:4200
```

## Deploy to Vercel

1. Import the repository in Vercel. `vercel.json` already sets the build and output.
2. Add the environment variable `NASA_API_KEY`.
3. Deploy. The key stays in the `api/nasa` function and never reaches the browser.

## Stack

Angular 22, Tailwind CSS 4, Vitest, Vercel Functions. See [AGENTS.md](AGENTS.md) for architecture,
conventions and data sources.
