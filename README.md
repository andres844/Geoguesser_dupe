# WorldGuess Local

WorldGuess Local is a fully local MVP of a GeoGuessr-style solo geography game built with Next.js, TypeScript, Tailwind CSS, and MapLibre GL JS.

It runs entirely on your machine with:
- no required backend service
- no required auth
- no required paid API keys
- local seed data + local image assets
- localStorage persistence for in-progress games and history

## Features

- Landing page with game settings:
  - rounds count
  - timer on/off + length
  - image movement toggle
  - region mode stub
  - local reset button
- Solo gameplay loop:
  - local mock street-view/image panel
  - guess map (MapLibre)
  - marker placement + submit
  - reveal true vs guessed point with connecting line
  - per-round score and distance
- Results page:
  - total score
  - per-round summary
  - local share text copy
  - replay/reset actions
- Local persistence:
  - in-progress game survives page refresh
  - completed game history with favorites
- Provider abstraction:
  - `LocalMockProvider` (default)
  - `GoogleStreetViewProvider` (stub)
  - `MapillaryProvider` (stub)
- Bonus:
  - multiple local images per round with next/prev controls
  - favorites in local history
  - country streak mode scaffold toggle
  - JSON import format for custom local rounds

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- MapLibre GL JS
- Vitest for unit tests

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm run dev
```

3. Open:

[http://localhost:3000](http://localhost:3000)

## Run Tests

```bash
npm test
```

## Local Data and Images

### Built-in dataset

The default local rounds live in:
- `/data/locationSeeds.ts`

Each `LocationSeed` supports:
- `id`
- `title`
- `imagePath` or `imagePaths`
- `lat`
- `lon`
- `country`
- `region`
- `difficulty`
- `heading`
- `pitch`
- `zoom`
- `description` (optional)

### Image assets

Round images are served from:
- `/public/rounds`

To add your own images:
1. Drop files into `/public/rounds`.
2. Update the matching `imagePath`/`imagePaths` in `/data/locationSeeds.ts`.

Example:

```ts
{
  id: 'my-round',
  title: 'My Location',
  imagePaths: ['/rounds/my-round-1.jpg', '/rounds/my-round-2.jpg'],
  lat: 41.9,
  lon: 12.5,
  country: 'Italy',
  region: 'europe',
  difficulty: 'medium',
  heading: 90,
  pitch: 0,
  zoom: 1.2
}
```

## Import Custom Rounds (JSON)

You can import additional rounds from the landing page using **Import Locations JSON**.

Expected format: array of `LocationSeed` objects.

Imported locations are saved in localStorage under `worldguess/imported-locations` and merged with built-in rounds.

## Provider Abstraction

Provider code lives in:
- `/lib/providers/base.ts`
- `/lib/providers/local-mock-provider.ts`
- `/lib/providers/google-street-view-provider.ts`
- `/lib/providers/mapillary-provider.ts`
- `/lib/providers/index.ts`

Current default is `localMock` (set in `/lib/constants.ts`).

To switch provider later:
1. Implement the provider class methods.
2. Enable selection in `SettingsPanel`.
3. Set desired default in `DEFAULT_SETTINGS.provider`.

## Local Storage Keys

- `worldguess/current-game`
- `worldguess/history`
- `worldguess/settings`
- `worldguess/imported-locations`

## Project Structure

- `/app` - pages and routing
- `/components` - UI components
- `/lib` - game logic, scoring, providers, storage utilities
- `/data` - local seed dataset
- `/public/rounds` - local mock image assets
- `/tests` - unit tests
