# Architecture and design notes

TypeScript, Three.js and Vite power the game. The simulation is independent of WebGL and the DOM. Keyboard or pointer controls feed a fixed 60 Hz simulation; rendering follows the browser frame rate. Catch-up time is bounded, and a hidden or unfocused page pauses the mission.

## Flight rules

The playable field is the X/Z plane presented in a 3D environment with a trailing camera. Heading zero points down negative Z; positive headings turn toward positive X. Thrust adds acceleration, and passive drag or an explicit brake reduces inertial velocity. Boost is consumed only for the portion of a physics step for which fuel remains.

Seeded generators create reproducible fields. The launch corridor, station and immediate core approach areas are clear of asteroids. The first core is straight ahead so the first recovery can be learned safely.

Collision and collection tests use the closest point on the ship's movement segment to avoid skipping objects between frames. Impacts push the ship out of the collision volume and grant brief immunity. Docking requires all cores, proximity, low speed and a separate input. Terminal mission states stop updating.

## Rendering

Visual assets are authored in code. Asteroids are instanced in three batches and particle effects reuse a pool. High quality enables restrained bloom and caps the device pixel ratio; low quality uses direct rendering at a lower ratio. The planet shader uses procedural noise.

## Interface and accessibility

Menus use native buttons and dialogs with visible focus. Dialogs contain keyboard focus. Flight events use a polite live region; high-frequency instruments avoid constant announcements. Pointer capture supports held touch controls and cancellation. Reduced-motion preferences disable interface animation, title drift and camera shake.

The game requires visual spatial navigation; a fully nonvisual mode is not implemented. Keyboard, touch and standard gamepads are supported. Camera motion, instrument contrast and label size can be adjusted. Multiplayer and cloud saves are not implemented.

## Persistence and validation

Preferences and personal records are stored under `orbital-frontier:v1`. Malformed, denied or full local storage does not prevent gameplay. No accounts, telemetry or runtime API integrations are used.

Cockpit settings, achievements, journals, daily records and checkpoints have separate local storage keys. Checkpoints store only flight state; asteroids, cores and supplies are regenerated from the mission seed. Range checks and identifier validation reject malformed saves. Daily records are bound to the UTC sector seed.

## Extended flight systems

`navigation.ts` owns signal selection and signed bearings; `hazards.ts` predicts against velocity. Shields spend reserve and absorb damage for a timed pulse while collision separation still runs. Boost is bounded by fuel and thermal capacity. Supplies use swept collection and stay available when their resource is full.

Practice missions disable hull damage, timer failure and competitive scoring. A state-driven tutorial observes piloting milestones. Scored missions record damage, distance, peak speed and boosting time for achievements and debriefs. Photo mode pauses simulation and changes only camera composition.

Unit tests cover layout, movement, recovery, collisions, resource limits, pause, extraction, failure, scoring and persistence. Browser tests exercise actual keyboard and touch input in the WebGL application. GitHub Actions repeats the build and tests on Linux.

`keybindings.ts` defines the allowed physical keyboard codes and validates unique mappings for every action. `KeyboardEditor` captures one key at a time, preserves keyboard access to cancellation, and applies changes through `FlightControls`. Utility shortcuts translate to the same application actions used by controller inputs. HUD and lesson text use the selected bindings.

`backup.ts` exports only seven game-owned storage keys. Import validates the complete envelope and compares every value with its canonical representation before writing. Restoring snapshots the old values first, changes only those keys, and attempts rollback after storage failures. `ui/backup.ts` previews validated files and clears the running flight before reload so unload checkpoint saving cannot overwrite the imported expedition.
