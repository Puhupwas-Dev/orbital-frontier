# Architecture

Orbital Frontier uses TypeScript, Three.js, and Vite. The flight simulation does not depend on WebGL or the DOM. Keyboard, touch, and gamepad input update the simulation at 60 Hz, while rendering follows the browser's frame rate. The game caps catch-up time and pauses when the page is hidden or loses focus, so a background tab does not consume mission time.

## Flight simulation

The ship moves on an X/Z plane inside a 3D scene. Heading zero points toward negative Z. Positive heading turns toward positive X. Thrust changes velocity. Drag and braking slow the ship. Boost burns fuel and heats the thrusters.

Seeded random generation makes each sector repeatable. Asteroids are kept out of the launch corridor and clear of the station and initial core approach. The first core sits ahead of the launch point to give new pilots a straightforward first recovery.

Collision and collection checks use the closest point along the ship's movement between simulation steps. This catches objects the ship might otherwise pass through between frames. A collision separates the ship from the obstacle and grants brief immunity. Docking requires all cores, a safe distance and speed, and a separate docking action. Completed and failed flights no longer advance.

## Rendering

Scene geometry, materials, and effects are built in code. Asteroids are created in batches. Particles reuse pooled objects. High quality enables bloom and limits the pixel ratio. Low quality skips post-processing and uses a smaller pixel ratio. The planet surface uses procedural noise shaders.

## Interface and accessibility

Controls use native buttons with visible keyboard focus. Dialogs support keyboard focus, and flight events are announced through a polite live region. Touch controls use pointer capture. Reduced-motion settings limit interface animation and camera movement.

The game depends on visual spatial navigation and does not provide non-visual navigation. Keyboard, touch, and gamepad controls are supported. Players can adjust camera motion, instrument contrast, and label size. There is no multiplayer or cloud-save support.

## Saves and validation

Preferences and pilot data are stored in the browser under `orbital-frontier:v1`, with separate keys for settings, achievements, journals, daily records, and checkpoints. Storage denial, malformed saves, or a full storage quota should not prevent a flight from running. The game has no account service, telemetry, or runtime backend.

Checkpoints store flight state rather than generated objects. Cores, asteroids, and supplies can be recreated from the mission seed. Imported values are checked for valid ranges and identifiers. Daily records use a sector seed based on the UTC date.

## Extended flight systems

`navigation.ts` selects signals and calculates their bearings. `hazards.ts` checks the ship's projected path for nearby risks. Shields use reserve while active. Collision separation still applies during a shield pulse. Fuel and heat limit boost speed. Supplies use the same swept-path checks as core collection.

Flight school has no hull damage, countdown failure, or score. Safe docking starts the next deterministic sector. Sector density grows over twenty sectors and then cycles, while session time, ship resources, and flight metrics carry forward. Each cleared sector gets a replay, and the active sector is checkpointed immediately. The tutorial runs in the first sector.

Scored missions track damage, distance, top speed, and boost time for the debrief and achievements. Photo mode pauses flight and changes the camera only. The flight recorder samples position and cockpit telemetry once per second and on mission events. It keeps up to five route logs in a separate storage key. Long or invalid logs are trimmed or discarded, and storage errors do not interrupt play. Playback interpolates between samples, limits seeking to the recording's duration, and redraws the seeded sector without changing the simulation.

## Input and backups

`game/keybindings.ts` defines supported physical keyboard codes and checks that each action has a unique binding. The keyboard editor captures one key at a time. Its cancel action remains available from the keyboard. HUD hints and lessons use the selected bindings. Controllers keep their existing mappings.

`game/backup.ts` validates the backup envelope and the supported storage keys before replacing a pilot profile. The UI previews a valid backup and clears the active flight before restoring it. If a storage write fails, the restore path attempts to put the previous values back.

Unit tests cover movement, recovery, collisions, resource limits, pausing, extraction, mission failure, scoring, and persistence. Browser tests exercise keyboard and touch input in the WebGL application. GitHub Actions runs the build and tests on Linux.
