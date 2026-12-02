# Known Issues & Browser Compatibility

## Supported Environments
- **Node.js**: Requires Node.js `>= 22.12.0` for Vite 8 and Vitest 5 (`npm run check`, `npm run build`, `npm test`). TypeScript typechecking (`npx tsc --noEmit`) works on Node 18+.
- **Browsers**: Chrome/Edge 115+, Firefox 115+, Safari 17+ with WebGL 2 hardware acceleration enabled.
- **Mobile & Touch**: Touch controls activate automatically on coarse-pointer devices and viewports `<= 900px`.

## Known Limitations
1. **WebGL Context Loss**: Under extreme GPU memory pressure or background tab suspension, browsers may evict the WebGL 2 context. Orbital Frontier pauses the simulation and displays the Error Recovery console (`ErrorRecoveryUI`) to reload or switch to Low/Adaptive quality.
2. **Private Browsing Storage Quotas**: Strict private/incognito sessions may block `localStorage` writes. Save operations automatically clear older replay caches on quota errors and allow JSON backup export/import.
3. **Browser Autoplay Policy**: Web Audio synthesis requires an initial pointer or keyboard gesture before engine ambience, dynamic music, and radio chimes become audible.
