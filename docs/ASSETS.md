# Asset credits

All game-specific visuals and sound in this initial implementation are procedural and included in source.

- Ship, station, asteroids, cores, planet and rings: Three.js meshes and GLSL in `src/scene/assets.ts`.
- Stars and distant belt: seeded geometry in `src/scene/world.ts`.
- Thruster glow: a canvas-generated radial texture.
- Interface icons and favicon: inline SVG and `public/favicon.svg`.
- Grain: an embedded SVG turbulence filter in the stylesheet.
- Engine ambience and mission signals: synthesized Web Audio in `src/game/audio.ts`.
- Fonts: system-installed fonts; no web fonts are downloaded.

Three.js is MIT-licensed. Vite, TypeScript, Vitest and Playwright retain their respective open-source licenses; license files are included with installed dependencies. No stock photography, third-party models, sampled music or proprietary artwork is bundled.

Kepler Expanse, Pathfinder PF-01, and location identifiers are fictional world-building details.
