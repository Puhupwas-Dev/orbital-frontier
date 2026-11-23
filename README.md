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
- **Flight school:** three cores, no damage or deadline, and interactive lessons. Practice flights do not set competitive records.
- **Daily frontier:** seven cores in a sector shared for the current UTC day. Daily records reset when the sector changes.

Fly through mint cores to collect them. The scanner shows unrecovered cores in mint, the home station in amber, asteroids in gray, and your ship as a white triangle. Once all cores are recovered, return within 23 m of the station, brake below 12 m/s, then dock deliberately.

Asteroid impacts reduce hull integrity. Boost consumes a reserve that recharges when released. Crossing the 580 m sector boundary damages the hull and pushes the ship back. A lost hull or expired extraction window ends the expedition. You can restart from the pause screen.

Sustained boost heats the engines. At full heat, boost locks until heat falls to 25%. **F / Shield** spends 25% reserve for 2.5 seconds of protection, followed by a 12-second cooldown. Amber repair kits restore up to 25% hull; blue reserve cells restore up to 45% reserve. A pickup stays available when its resource is full.

**T / Sector map** pauses flight and lets you choose a signal. **C / Camera** cycles chase, overhead and close views. **P / Photo mode** pauses flight and provides orbit, height and distance controls with PNG export.

The pilot log stores achievements and the latest twenty debriefs, with JSON export. Flight analysis explains score bonuses and reviews actual movement and damage. Checkpoints save every five seconds and on pause. **Save expedition & return home** preserves a resumable flight. Starting a new expedition or choosing the regular return-home action discards the checkpoint.

Settings include audio volume, steering response, inverted steering, three ship finishes, reduced camera motion, instrument contrast and larger labels. Saves stay in this browser; exports download locally unless you choose to share them.

**Keyboard controls** in settings lets you remap flight actions and utility shortcuts. Conflicting keys are rejected, Escape remains reserved for pause, and the HUD, field guide and flight-school lessons reflect your selected controls. Restore default controls at any time; touch and controller inputs remain available.

**Pilot backup and restore** downloads cockpit preferences, key bindings, scores, achievements, the flight journal and a saved expedition as JSON. Choose a backup file to validate and preview it before replacing this browser's profile. Files over 128 KB, unknown fields and malformed records are rejected. Import attempts restore the previous values if a storage write fails; a recovery error is shown if browser storage also blocks rollback. Download the current profile before replacing it.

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

This version was substantially generated and implemented with OpenAI Codex at the repository owner's request. It must not be described as mainly human-written code or as having a longer development history than its actual commits show. Any submission should disclose this assistance and check the receiving platform's requirements.

Game visuals and sound are created procedurally in source. No third-party game art, music or proprietary source was copied. Dependencies retain their respective licenses. No open-source license has been granted to the game source by this repository; the owner should decide licensing terms before distributing it to others.
