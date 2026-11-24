# Architecture and design

The game is powered by TypeScript, Three.js and Vite. The simulation is isolated from WebGL and the DOM. Either keyboard or pointer input controls the 60 Hz simulation; the render rate is bound to browser frame rate. The catch-up time is limited, and the game is paused on hidden or unfocused tab while the mission continues.

## Flight mechanics

The playable area is an X/Z plane shown in 3D with a trailing camera. Heading zero is oriented towards negative Z direction; positive headings rotate towards positive X. The thrust provides an acceleration, drag or brake decreases the inertia speed. The boost is spent for the duration of physics update which corresponds to the amount of fuel.

Random seeded generators provide a repeatable field. There are no asteroids in the launch corridor, station and close to the first core approach. The first core is straight ahead so that the first docking attempt could be done safely.

Collision and collection tests use the nearest point of the ship’s movement segment to ensure no objects are missed between frames. Collision pushes the ship out of the collision volume and provides temporary immunity. Docking requires all cores, proximity, slow speed, and an additional input. The terminal mission states are not updated.

## Rendering

Objects are created by code. Asteroids are created in three batches. A pool is used for particle system objects. High level quality has bloom but constrains the device pixel ratio while low quality does direct rendering with a limited device pixel ratio. The Planet has procedural noise shaders.

## User interface and Accessibility

All buttons use native elements and have visible focus. The dialog boxes have keyboard focus support. Polite live region technique is employed for flight events. Announcements are made on high frequent instruments. Pointer capture is used in touch controls. Reduced motion setting disables user interface animations and movements of title and camera.

The game requires visual spatial navigation; there is no support for non-visual navigation. Keyboard, touch and game pads are supported input devices. Customization of camera motions, instrument labels and contrast is available. There is no multiplayer support or cloud saves.

## Persistence and Validation

User preferences and personal data persist to `orbital-frontier:v1`. Malformed save files, access denial, and total use of local storage have no effect on the game functioning. There are no account services, telemetry and there is no integration with the runtime API.

Configuration, achievements, journals, daily logs, and checkpoints use separate local storage locations. Checkpoints contain only flight data, since asteroids, cores, and supplies are recreated depending on the mission seed. Range check and ID validation are applied to filter malformed saves. Daily logs are bound to UTC sector seed.

## Extended Flight Systems

`navigation.ts` listens for signals and determines the bearing; `hazards.ts` predicts the hazards depending on the velocity. Shields spend the reserve and are being damaged during the time of the pulse, despite collision separation being turned on. Boost speed is capped to the amount of the fuel and thermal capacity. Supplies are gathered through the swept collection mechanism.

Practice modes disable hull damage, timer failure and competition scoring. State-guided tutorials track flying achievements. Scored missions tally hull damage, distance, top speed and boost time for achievements and debriefing. Photo mode halts simulation and changes only camera composition. The flight log logs position and cockpit telemetry at each second and mission event. It caches up to five valid route logs in a separate local-storage key; lengthy logs are trimmed, invalid logs are discarded, and any storage errors do not interfere with completion of the flight. Playback interpolates between samples, clamps seeking to the logged interval and re-draws the seeded sector map without affecting the simulation.

Tests cover layout, movement, recovery, collision detection, resource limits, pause, extraction, mission failures, scoring and persistence. Browser tests verify real keyboard and touch events in the WebGL application. GitHub Actions rebuilds and runs the tests on Linux.

The `keybindings.ts` file contains the supported physical keyboard codes and checks unique binding of every action. `KeyboardEditor` accepts one key at a time, keeps keyboard control over cancelling and binds changes via `FlightControls`. Shortcut keys correspond to the same application actions available on controllers. Text and lessons in the HUD employ selected bindings.

The `backup.ts` file includes just seven storage keys for which the game is responsible. Import function validates the whole envelope and compares values with the original one prior to writing them down. Backup restoration procedure will use the old values and make modifications in these keys, trying the rollbacks if there are any storage problems. The `ui/backup.ts` file shows validated backups and wipes the current flight.
