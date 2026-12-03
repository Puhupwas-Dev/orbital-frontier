# Changelog

## [1.0.0] - 2026-11-30
### Added
- **Flight & Moment-to-Moment Play**: Responsive banking/drifting, animated thruster flames, directional impact sparks, speed streaks, hazard screen distortion (with reduced-motion support), lateral strafe (`Z/X`), roll (`,/.`), dash (`V`), 180° quick-turn (`B`), tether/tractor beam (`G`), interactive docking corridor with optional assist, subsystem power balancing (`1-4`), and in-flight emergency repairs (`R`).
- **Missions & Exploration**: Salvage contracts, rescue escape-pod missions, anomaly scanning, fragile timed deliveries, optional bonus relics, random encounters, multi-step mission chains, 10 interconnected sectors with fog-of-war map, handcrafted landmarks, and independent difficulty presets.
- **Progression & Customization**: Credits economy, 5 unlockable ships (`Pathfinder`, `Kestrel`, `Titan Rig`, `Specter`, `Aegis Responder`), 6 subsystem upgrade tracks, 8 specialist equipment modules with tradeoffs, appearance customization (patterns, decals, engine colors, ship name, cockpit themes), pilot certifications, achievements, and daily/weekly challenges.
- **Living World & Story**: Animated station cranes and runway beacons, orbital traffic vessels, meteor showers/electrical storms/solar flares, dynamic eclipse lighting, destructible debris, animated hangar drones/steam, 4 factions with reputation tiers, Commander Elena Vance dispatcher, interactive character dialogues, 5-chapter campaign (*The Kepler Anomaly*), and environmental flight logs.
- **Presentation, Audio & Production**: Cinematic mission intros, dynamic intensity soundtrack, distinct SFX, contextual radio chatter with subtitles, photo mode filters/FOV/hide-UI, replay bookmarks & multi-camera transforms, debrief flight path map, 3 save slots + autosave, adaptive performance presets, error recovery console, and 48 automated unit test files.

## [1.1.0] - 2026-12-03
### Added
- **Dockyard Station Services & Market Exchange**: Full hull repair quoting with faction discounts, cryo-fuel top-off, black-box telemetry packet decoding, and per-sector salvage market price trends (`station_services.ts`, `station_services_ui.ts`).
- **Cargo Bay Manifest & Fragile Stabilizer**: Slot-level cargo tracking, mass acceleration penalties, fragile payload damping, and per-item condition appraisals (`cargo_manifest.ts`).
- **Autopilot Cruise Control & Flight Envelope**: Optional target speed cruise assist, manual override, braking advice, and live G-force monitoring (`autopilot.ts`).
- **AI Wingman Escort Drones**: Orbiting `Vesper-1` Scout and `Patch-2` Repair drones that sweep perimeters, mark targets, and weld micro-fractures (`wingman.ts`).
- **Harmonic Signal Triangulation Decoder**: Interactive frequency and phase tuning minigame for extracting encrypted orbital telemetry (`signal_decoder.ts`, `signal_decoder_ui.ts`).
- **Procedural Celestial Shaders & Landing Showcase**: Custom GLSL nebula backdrop, orbital megastructure ring, drifting dust motes (`celestial.ts`), glassmorphic home telemetry strip (`landing_showcase.ts`), and Tactical Scenarios gauntlet trials (`tactical_scenarios.ts`, `tactical_scenarios_ui.ts`).
- **Expanded Calibration, Weather & Drill Catalogs**: Equipment calibration blueprints, orbital weather forecasts, and tactical certification drills with full unit test coverage (41,200+ total lines, 48 git commits).
