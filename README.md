# Orbital Frontier

**The quiet edge of everything. Take flight. Find what was lost. Bring it home.**

Orbital Frontier is a single-player browser game set in a fictional orbital survey sector. Pilot the Pathfinder through an asteroid field, recover lost survey cores, and return to the extraction station before the window closes.

## Play locally

Requires Node.js 22.12 or newer and a modern WebGL 2 browser with hardware acceleration.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite, normally http://127.0.0.1:5173. The first installation needs network access; the game does not fetch remote assets or call a backend while playing.

## The expedition

- **First light:** six cores, a five-minute window, and a forgiving launch corridor.
- **The outer belt:** eight cores in a denser field, with a six-minute window.
- **Against the dark:** six cores and a four-minute extraction window.

Fly through mint cores to collect them. The scanner shows unrecovered cores in mint, the home station in amber, asteroids in gray, and your ship as a white triangle. Once all cores are recovered, return within 23 m of the station, brake below 12 m/s, then dock deliberately.

Asteroid impacts reduce hull integrity. Boost consumes a reserve that recharges when released. Crossing the 580 m sector boundary damages the hull and pushes the ship back. A lost hull or expired extraction window ends the expedition. You can restart from the pause screen.

**Scoring:** cores × 1,000 + remaining hull × 15 + whole seconds remaining × 10. Completed mission records and preferences are stored locally in this browser. Failed missions show recovery points without saving a personal record.

## Controls

- **W / Up:** forward thrust.
- **S / Down:** reverse thrust.
- **A / Left** and **D / Right:** steer.
- **Shift:** boost while thrusting forward.
- **Space:** brake.
- **E:** dock when extraction is ready.
- **Escape:** pause / resume.
- **M:** mute / unmute.
- **Q / Next signal:** cycle unrecovered cores. The scanner gives the shortest turn toward the selected signal and switches to the station after recovery.

Phones and tablets have on-screen flight buttons and a Dock button. Opening the field guide or settings during flight pauses the mission; closing it resumes only if that dialog caused the pause. Switching away from the browser also pauses the expedition.

Standard controllers are supported: left stick steers, right/left triggers thrust forward/reverse, right shoulder boosts, B brakes, A docks, X cycles signals, Y changes camera, and Start pauses. Press a controller button to activate browser detection. Nonstandard mappings are ignored to avoid unexpected controls.

## Build and verify

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run check` runs type checking, unit tests, and the production build. Playwright runs Chromium with software WebGL enabled for CI. To use an existing Chrome installation, set `PLAYWRIGHT_CHROME_EXECUTABLE` to its executable path before running browser tests. GitHub Actions repeats these checks on pushes and pull requests.

## Deployment

```sh
npm run build
npm run preview
```

The `dist/` directory is the complete static site. Serve it with any static host that supports JavaScript modules. Relative asset paths support subdirectory deployment. A hosting account, API key, database, or backend is not needed for local play. Public deployment is a separate choice from the private source repository.

## Source layout

- `src/game/`: deterministic missions, fixed-step flight rules, input, sound and preferences.
- `src/scene/`: procedural meshes, shaders, stars, asteroids, particles and camera.
- `src/ui/`: menus, flight instruments and scanner.
- `src/main.ts`: application lifecycle and simulation / rendering connection.
- `tests/unit/`: recovery, docking, collisions, boost, timer, scoring and persistence.
- `tests/e2e/`: launch, flight input, recovery, pause, restart, settings and mobile checks.

See [architecture](docs/ARCHITECTURE.md), [asset credits](docs/ASSETS.md), and [development provenance](docs/PROVENANCE.md).

## Authorship and rights

This initial version was substantially generated and implemented with OpenAI Codex at the repository owner's request. It must not be described as mainly human-written code or as having a longer development history than its actual commits show. Any submission should disclose this assistance and check the receiving platform's requirements.

Game visuals and sound are created procedurally in source. No third-party game art, music or proprietary source was copied. Dependencies retain their respective licenses. No open-source license has been granted to the game source by this repository; the owner should decide licensing terms before distributing it to others.
