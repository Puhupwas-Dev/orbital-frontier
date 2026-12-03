# Orbital Frontier

**The silent edge of all. Fly into the void. Recover the past. Come home.**

Orbital Frontier is a single-player browser game set in a fictional orbital survey sector. Fly the Pathfinder through an asteroid field, recover the lost survey cores, and reach the extraction station before the window closes.

## Run locally

You need Node.js 22.12 or newer and a modern browser with hardware acceleration and WebGL 2 support.

```sh
npm ci
npm run dev
```

Open the localhost address printed by Vite, usually http://127.0.0.1:5173. Installing dependencies requires internet access. During play, the game loads no remote content and makes no backend requests.

## The expeditions

- **First light:** recover six cores in five minutes. The launch route is clear.
- **The outer belt:** recover eight cores in a crowded field within six minutes.
- **Against the dark:** recover six cores before the four-minute window closes.
- **Flight school:** begin with three cores and twelve asteroids. Dock safely to open denser sectors. Core count grows to eight, while ship resources and session time carry over. There is no timer or hull damage. Every cleared sector gets a replay, and checkpoints let you resume a long session. Practice flights do not record scores.
- **Daily frontier:** find seven cores in a sector that changes each UTC day. Records reset with the sector.

Collect the cores from mint-colored asteroids by flying through them. The HUD shows uncollected cores in mint, the station in amber, asteroids in gray, and your ship as a white triangle. After collecting every core, approach the station within 23 m, slow below 12 m/s, and dock.

Collisions damage the hull and push the ship away from the obstacle. The sector boundary is 580 m from the center and also damages the hull when crossed. Boost uses reserve fuel, which recharges while the ship is at rest. A destroyed hull or an expired extraction window ends a scored run. Start another round from the pause menu.

Boost heats the thrusters. At full heat, it locks until the temperature falls to 25%. **F / Shield** spends 25% reserve over 2.5 seconds and has a 12-second cooldown. Amber repair kits restore up to 25% hull. Blue reserve cells restore 45% fuel. A supply disappears when the matching resource is full.

**T / Sector map** pauses flight while you choose a signal. **C / Camera** switches between chase, overhead, and close views. **P / Photo mode** pauses flight and lets you adjust orbit, height, and distance, then export a PNG.

Your pilot log keeps achievements and the last twenty debriefs. You can export them as JSON. The flight recorder keeps event and telemetry logs for the last five flights. Open a recording after a flight or from the pilot log to replay, scrub, or export it. Recordings are separate from pilot backups. Flight analysis shows how bonus points were calculated and summarizes the flight and any damage. Checkpoints save every five seconds and whenever you pause. Choose **Save expedition & return home** to keep a flight for later. Starting a new expedition or choosing the default return-home option erases that checkpoint.

Settings cover audio volume, steering sensitivity, inverted steering, three ship finishes, camera movement, instrument contrast, and label size. Saves stay in this browser. You can download or share exports.

Use **Keymap controls** in settings to remap keyboard actions and utilities. Conflicting bindings are rejected, and Escape always pauses the game. HUD hints, the field guide, and flight school lessons use your chosen keys. You can restore the defaults at any time. Touch controls and gamepads work as before.

**Pilot backup and restore** saves cockpit settings, keybindings, scores, achievements, the flight log, and a saved expedition as JSON. Choose a backup file to validate it and preview its contents. Select **Replace This Pilot** to import it. Files over 128 KB, unknown fields, and malformed records are rejected. If writing the imported data fails, the game tries to restore the previous profile. It reports an error if the browser also blocks that rollback. Export a backup of your current profile before replacing it.

**Scoring:** cores × 1,000 + remaining hull × 15 + whole seconds left × 10. Completed mission records and preferences are saved in this browser. Failed missions show recovery points but do not set a personal record.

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

Phones and tablets have on-screen flight controls and a Dock button. Opening the field guide or settings during a flight pauses the mission. Closing the dialog resumes only if it caused the pause. Switching away from the browser also pauses the expedition.

Standard controllers are supported. The left stick steers, the triggers thrust forward or reverse, and the right shoulder button boosts. B brakes, A docks, X cycles signals, Y changes the camera, and Start pauses. Press a controller button to let the browser detect it. Other mappings are ignored.

## Build and verify

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run check` runs type checking, unit tests, and the production build. Playwright runs Chromium with software WebGL enabled for CI. To use an existing Chrome installation, set `PLAYWRIGHT_CHROME_EXECUTABLE` to its executable path before running browser tests. GitHub Actions repeats these checks on pushes and pull requests.

Verification on 25 November 2026: type checking, all 84 unit tests, and the production build passed. The unit suite includes a 30-minute flight-school simulation run. Manual browser checks covered conflicting-key rejection, remapping after reload, updated field-guide hints, backup export, malformed-file rejection, saved-expedition preview, and profile restoration. Playwright could not start locally because Windows returned `spawn EPERM` while it tried to create a worker process. The latest GitHub Actions result has not been verified.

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

Puhupwas-Dev created this game. The visuals and sound are generated by the source code. The project does not include third-party game art, music, or proprietary source. Dependencies keep their own licenses. This repository does not grant an open-source license to the game. The owner should choose license terms before distributing it.
