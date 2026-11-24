# Orbital Frontier

**The silent edge of all. Fly into the void. Recover the past. Come home.**

Orbital Frontier is a single-player browser game, taking place in a fictional orbital survey sector. Navigate the Pathfinder through an asteroid field, recover the lost survey cores, and make it back to the extraction station before the window expires.

## Run locally

Needs Node.js 22.12 or newer and a modern browser with hardware acceleration supporting WebGL 2.

```sh
npm ci
npm run dev
```

Start playing using the localhost address printed by Vite, most often http://127.0.0.1:5173. Initial installation requires internet access; game does not download any remote content nor communicates with the backend while playing.

## The expeditions

- **First light:** six cores, five minutes window, and easy launch route.
- **The outer belt:** eight cores in a crowded field, window size is six minutes.
- **Against the dark:** six cores and a four minutes extraction window.
- **Flight school:** three cores, no damage nor deadline allowed, and interactive tutorials. Demo flights cannot be entered to competition tables.
- **Daily frontier:** seven cores in the sector used during the UTC day. Records expire with daily change in the sector.

Harvest all the cores of the mint-colored asteroid by passing through them. Undetected cores appear on the HUD in mint color, station in amber color, asteroids in gray color, and your spacecraft as a white triangle. Once you harvest all the cores, head towards the station to within 23 m range, decelerate below 12 m/s and dock safely.

Collision with anything damages the hull of the spacecraft. Usage of boost utilizes reserve and it will recharge only if you come to rest. Collisions within the 580 m sector border damage the hull and will push the spacecraft backwards. Damage to the hull and the closure of the extraction window means the end of the run. You can play another round by pausing the game from the pause menu.

Usage of boost raises the temperature of the thrusters. Once the thrusters become fully hot, boost gets locked until the temperature drops to 25%. **F / Shield** consumes 25% of the reserve in 2.5 seconds and cooldown period is 12 seconds. Kits of amber color repair the hull up to 25%, blue reserve cells will refill 45% of the reserve. The object disappears once it is filled to full capacity.

**T / Sector map** halts the flight allowing you to choose a signal. **C / Camera** switches between chase, overhead and close camera views. **P / Photo mode** pauses the flight and offers orbit, height and distance settings as well as PNG file export.

Your pilot log contains all your achievements and the last twenty debriefs which you may export in JSON format. Flight recorder logs the last five flights with events and telemetry. Flight recordings may be accessed right after the flight or from pilot log to be scrubbed, played and exported in JSON format. The recordings are not included in the pilot profile backup. Flight analysis explains the calculation of bonus points and includes an analysis of actual flight and damage. Checkpoints are saved every five seconds and upon pausing the flight. **Save expedition & return home** saves your resumable flight. Starting a new expedition or selecting the default return home option will erase the checkpoint.

Settings allow you to control the audio volume, steering sensitivity, inverted steering, three ship finishes, reduced camera movement, instruments contrast and bigger labels. Saves are stored in this browser; exports are downloaded or shared.

**Keymap controls** in settings allows you to customize the mappings of actions and utilities on the keyboard. Conflicting keymaps will be rejected, Escape will always be mapped to pause, and HUD, field guide and flight school lessons will use the chosen keymap. The default keymaps can be restored at any time; touch controls and controllers will still work.

**Pilot backup/restore** saves cockpit configuration, keybindings, score, achievements, the flight log and a saved expedition to JSON. Select a backup file to validate and see what it contains, then click Replace This Pilot to replace this browser pilot. File size larger than 128 KB, unknown fields and malformed records will be rejected. If the import fails due to storage write problems, it will try to recover previous state, but the failure will be shown if browser storage is not cooperating with the rollback. Backup the current profile first before replacing it.

**Scoring:** number of cores × 1,000 + remaining hull × 15 + remaining whole seconds × 10. Mission complete records and preferences are saved locally in this browser. Failed missions are shown with recovery points without personal record being saved.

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

Verification on 23 November 2026: all 67 unit tests, type checking and the production build passed. Live browser checks confirmed conflicting-key rejection, remapping persistence after reload, updated field-guide hints, backup export, malformed-file rejection, saved-expedition preview and restoration of the original profile. The 13-test Playwright suite could not start locally because the Windows environment returned `spawn EPERM` when creating its worker process. The automated browser suite and the latest GitHub Actions result remain unverified.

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

This game was created by Puhupwas-Dev. Game visuals and sound are created procedurally in source. No third-party game art, music or proprietary source was copied. Dependencies retain their respective licenses. No open-source license has been granted to the game source by this repository; the owner should decide licensing terms before distributing it to others.
