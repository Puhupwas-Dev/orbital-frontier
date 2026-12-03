import { MISSIONS } from '../game/model';

const icons = {
  orbit: '<circle cx="12" cy="12" r="7"/><path d="M2 17 22 7M12 7v10M8 12h8"/><circle cx="20" cy="8" r="1.5" fill="currentColor"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4zM17 8c3 2 3 6 0 8M20 5c5 4 5 10 0 14"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6"/>',
  settings: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="18" r="2" fill="currentColor"/>',
  fullscreen: '<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
};

export function icon(name: keyof typeof icons): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

export function renderInterface(root: HTMLElement): void {
  root.innerHTML = `
    <div id="universe" class="universe"></div>
    <div class="atmosphere" aria-hidden="true"></div>
    <div id="hazard-distortion" class="hazard-distortion" aria-hidden="true"></div>
    <div class="grain" aria-hidden="true"></div>
    <header class="topbar">
      <a class="brand" href="./" aria-label="Orbital Frontier home">${icon('orbit')}<span>ORBITAL<br>FRONTIER</span><span class="brand-divider"></span><span class="edition">KEPLER COMMAND · v1.0</span></a>
      <nav aria-label="Game navigation">
        <div class="pilot-pill" id="pilot-status-pill" aria-label="Pilot summary">
          <span id="pilot-rank-badge">R1</span>
          <strong id="pilot-credits-badge">1,200 CR</strong>
        </div>
        <button id="open-hangar-btn" class="text-button nav-chip">Hangar</button>
        <button id="open-atlas-btn" class="text-button nav-chip">Sectors</button>
        <button id="open-factions-btn" class="text-button nav-chip">Story</button>
        <button id="open-chains-btn" class="text-button nav-chip">Chains</button>
        <button id="open-trials-btn" class="text-button nav-chip">Trials</button>
        <button id="open-codex-btn" class="text-button nav-chip">Codex</button>
        <button id="open-career-btn" class="text-button nav-chip">Career</button>
        <button id="manual-button" class="text-button">Manual <span class="nav-index">↗</span></button>
        <button id="audio-button" class="icon-button" aria-label="Mute sound" aria-pressed="false">${icon('sound')}</button>
        <button id="settings-button" class="icon-button" aria-label="Open settings">${icon('settings')}</button>
        <button id="fullscreen-button" class="icon-button fullscreen-button" aria-label="Enter fullscreen">${icon('fullscreen')}</button>
      </nav>
    </header>

    <main id="home" class="home">
      <div class="hero">
        <p class="eyebrow"><span class="status-dot"></span> KEPLER EXPANSE · LIVING ORBITAL SALVAGE</p>
        <h1>ORBITAL<br><span>FRONTIER</span><span class="title-star" aria-hidden="true">✳</span></h1>
        <p class="hero-copy">Tense salvage contracts, responsive 3D flight, tractor-beam recovery, and a living orbital frontier.</p>
        <div class="expedition-picker">
          <div class="section-label"><span>01 / CHOOSE YOUR EXPEDITION</span><span id="mission-duration">05:00</span></div>
          <div class="mission-tabs" role="group" aria-label="Expedition">
            ${MISSIONS.slice(0, 6).map((mission, index) => `<button class="mission-tab ${index === 0 ? 'selected' : ''}" data-mission="${mission.id}" aria-pressed="${index === 0}"><span class="mission-number">0${index + 1}</span><span>${mission.name}</span></button>`).join('')}
          </div>
          <p id="mission-description" class="mission-description">${MISSIONS[0].description}</p>
        </div>
        <div class="launch-row">
          <button id="launch-button" class="primary-button"><span>Begin expedition</span>${icon('arrow')}</button>
          <span class="launch-note">ACTIVE SHIP: <b id="home-ship-name">PATHFINDER</b><br><span id="best-score">YOUR NEXT FRONTIER AWAITS</span></span>
        </div>
        <div id="landing-showcase-slot"></div>
        <div class="quick-deck-cards">
          <button class="deck-card" id="card-hangar"><span>SHIPYARD</span><strong>Upgrades &amp; Livery</strong></button>
          <button class="deck-card" id="card-atlas"><span>SECTOR MAP</span><strong>10 Charted Regions</strong></button>
          <button class="deck-card" id="card-story"><span>CAMPAIGN</span><strong>The Kepler Anomaly</strong></button>
          <button class="deck-card" id="card-services"><span>DOCKYARD</span><strong>Repairs &amp; Exchange</strong></button>
          <button class="deck-card" id="card-decoder"><span>SURVEY LAB</span><strong>Signal Triangulation</strong></button>
        </div>
      </div>
      <aside class="sector-note" aria-label="Expedition location"><span class="sector-cross">+</span><p>KEPLER EXPANSE</p><span>SECTOR 07 / OUTER ORBIT</span><div class="sector-line"></div><span class="sector-coordinate">38° 14′ N &nbsp; / &nbsp; 112° 08′ E</span></aside>
      <footer class="home-footer"><div class="mission-steps"><span><b>01</b> PILOT</span><span class="step-line"></span><span><b>02</b> TRACTOR &amp; SALVAGE</span><span class="step-line"></span><span><b>03</b> DOCK &amp; UPGRADE</span></div><div class="system-status"><span class="status-dot"></span> ALL SYSTEMS NOMINAL <span class="version">v1.0</span></div></footer>
    </main>

    <section id="hud" class="hud" aria-label="Flight instruments" hidden>
      <div class="mission-hud"><p class="eyebrow">EXPEDITION <span id="hud-mission">FIRST LIGHT</span></p><h2 id="objective-title">Recover survey cores</h2><div class="objective-count"><span id="core-count">0</span><span class="count-divider">/</span><span id="core-total">6</span><span class="objective-caption">CORES SECURED</span></div><p id="flight-hint" class="flight-hint">Fly through or tractor the glowing targets to recover them.</p><div class="core-progress" id="core-progress"></div></div>
      <div class="clock-hud"><span class="instrument-label">EXTRACTION WINDOW</span><strong id="mission-clock">05:00</strong><span id="flight-state-label">FLIGHT ACTIVE</span></div>
      <button id="pause-button" class="icon-button pause-button" aria-label="Pause expedition">${icon('pause')}</button>
      <div id="radio-banner" class="radio-banner" role="status" aria-live="polite" hidden><span id="radio-speaker">KEPLER-ATC</span><p id="radio-text"></p></div>
      <div id="emergency-banner" class="emergency-banner" role="alert" hidden><strong id="emergency-title">SUBSYSTEM FAULT</strong><span id="emergency-desc">Hold [R] to repair</span><div class="meter-track"><span id="emergency-progress"></span></div></div>
      <div id="target-marker" class="target-marker" aria-hidden="true"><span class="marker-bracket"></span><span id="marker-text">SURVEY CORE</span></div>
      <div class="ship-instruments">
        <div class="ship-name"><span class="status-dot"></span> <span id="hud-ship-name">PATHFINDER</span> <span id="hud-ship-callsign">PF-01</span></div>
        <div class="speed-row"><strong id="ship-speed">000</strong><span>m/s<br><b>VELOCITY</b></span></div>
        <div class="meter"><div><span>HULL INTEGRITY</span><span id="hull-value">100%</span></div><div class="meter-track"><span id="hull-meter"></span></div></div>
        <div class="meter boost-meter"><div><span>BOOST RESERVE</span><span id="fuel-value">100%</span></div><div class="meter-track"><span id="fuel-meter"></span></div></div>
        <div class="power-hud" aria-label="Subsystem power allocation">
          <div class="power-head"><span>POWER</span><div class="power-presets"><button data-power-preset="balanced">BAL</button><button data-power-preset="pursuit">ENG</button><button data-power-preset="defense">SHD</button><button data-power-preset="salvage">SAL</button></div></div>
          <div class="power-bars"><span id="pwr-eng">ENG 34%</span><span id="pwr-shd">SHD 33%</span><span id="pwr-sal">SAL 33%</span></div>
        </div>
        <div class="system-readouts"><span>TRACTOR [G]</span><strong id="tractor-status">STANDBY</strong></div>
      </div>
      <div class="navigation-hud">
        <div class="radar-header"><span>PROXIMITY SCANNER</span><span id="heading-value">000°</span></div>
        <canvas id="radar" width="360" height="360" aria-label="Scanner: mint dots are survey cores, amber is the station, triangle is your ship"></canvas>
        <div class="target-info"><span id="target-label">SURVEY CORE 1</span><strong id="target-distance">95 m</strong></div>
        <p id="target-bearing" class="bearing-advice">On course</p>
        <p id="docking-corridor-status" class="docking-corridor-status">Corridor standby</p>
        <button id="cycle-target" class="signal-button">Next signal <kbd>Q</kbd></button>
      </div>
      <div class="keyboard-hints"><span><kbd>W S</kbd> THRUST</span><span><kbd>A D</kbd> STEER</span><span><kbd>Z X</kbd> STRAFE</span><span><kbd>V</kbd> DASH</span><span><kbd>G</kbd> TRACTOR</span><span><kbd>R</kbd> REPAIR</span><span><kbd>SHIFT</kbd> BOOST</span><span><kbd>SPACE</kbd> BRAKE</span><span><kbd>ESC</kbd> PAUSE</span></div>
      <button id="dock-button" class="dock-button" hidden>Dock &amp; complete <kbd>E</kbd></button>
      <div class="touch-controls" id="touch-controls"><div class="touch-pad"><button data-control="left" aria-label="Steer left">←</button><div><button data-control="thrust" aria-label="Thrust forward">↑</button><button data-control="reverse" aria-label="Reverse thrust">↓</button></div><button data-control="right" aria-label="Steer right">→</button></div><div class="touch-actions"><button data-control="tractor" aria-label="Tractor beam">TRACTOR</button><button data-control="boost" aria-label="Boost">BOOST</button><button data-control="brake" aria-label="Brake">BRAKE</button></div></div>
    </section>

    <div id="toast" class="toast" role="status" aria-live="polite"></div>
    <div id="damage-flash" class="damage-flash" aria-hidden="true"></div>

    <section id="pause-screen" class="screen-overlay" aria-label="Expedition paused" hidden><div class="overlay-panel"><p class="eyebrow">A MOMENT IN THE QUIET</p><h2>Flight paused.</h2><p>Your ship and mission clock are on hold.</p><button id="resume-button" class="primary-button"><span>Resume expedition</span>${icon('arrow')}</button><button id="pause-restart" class="secondary-button">Restart this expedition</button><button id="return-home" class="text-button">Return to flight program</button></div></section>
    <section id="result-screen" class="screen-overlay" aria-label="Expedition result" hidden><div class="overlay-panel result-panel"><p class="eyebrow" id="result-eyebrow">MISSION DEBRIEF</p><h2 id="result-title">Welcome home.</h2><p id="result-copy">All survey cores recovered. The frontier knows your name.</p><div class="result-stats"><div><span>MISSION SCORE</span><strong id="result-score">0</strong></div><div><span>CREDITS EARNED</span><strong id="result-credits">+0 CR</strong></div><div><span>FLIGHT TIME</span><strong id="result-time">00:00</strong></div><div><span>CORES RECOVERED</span><strong id="result-cores">6 / 6</strong></div><div><span>HULL INTEGRITY</span><strong id="result-hull">100%</strong></div><div><span>OPTIONAL RELICS</span><strong id="result-optional">0</strong></div></div><canvas id="debrief-path-canvas" width="380" height="160" class="debrief-path-canvas" aria-label="Flight path map"></canvas><p class="record-note" id="record-note"></p><button id="replay-button" class="primary-button"><span>Fly again</span>${icon('arrow')}</button><button id="result-home" class="secondary-button">Choose another expedition</button></div></section>

    <dialog id="manual-dialog" class="modal" aria-labelledby="manual-title"><div class="dialog-heading"><span class="eyebrow">PATHFINDER / FIELD NOTES</span><button class="icon-button" data-close-dialog aria-label="Close flight manual">${icon('close')}</button></div><h2 id="manual-title">A pilot’s field guide.</h2><p>Recover every glowing survey core, then bring your ship back to the amber station at the center of the scanner.</p><div class="manual-steps"><div><span>01</span><p><b>Follow the signal.</b> Mint dots on your scanner mark unrecovered cores. Fly through a core or hold G for tractor beam recovery.</p></div><div><span>02</span><p><b>Keep your hull intact.</b> Asteroids cause collision damage. Use V to dash, Z/X to strafe, and R to repair subsystem emergencies.</p></div><div><span>03</span><p><b>Make a careful approach.</b> Once every core is secured, return within 23 m of the station, brake below 12 m/s, and press E or tap Dock.</p></div></div><div class="controls-list"><div><kbd>W / ↑</kbd><span>Forward thrust</span></div><div><kbd>S / ↓</kbd><span>Reverse thrust</span></div><div><kbd>A D / ← →</kbd><span>Turn left / right</span></div><div><kbd>SHIFT</kbd><span>Boost engines</span></div><div><kbd>SPACE</kbd><span>Brake</span></div><div><kbd>E</kbd><span>Dock at station</span></div><div><kbd>ESC</kbd><span>Pause / resume</span></div><div><kbd>M</kbd><span>Mute / unmute</span></div></div><p class="manual-footnote">Touch controls appear on phones and tablets. Earn credits to unlock new ships, upgrades, and equipment in the Hangar.</p><button class="secondary-button" data-close-dialog>Ready for the frontier</button></dialog>
    <dialog id="settings-dialog" class="modal settings-modal" aria-labelledby="settings-title"><div class="dialog-heading"><span class="eyebrow">FLIGHT PREFERENCES</span><button class="icon-button" data-close-dialog aria-label="Close settings">${icon('close')}</button></div><h2 id="settings-title">Your cockpit.</h2><div class="setting-row"><div><strong>Flight audio</strong><p>Engine ambience and recovery signals.</p></div><button id="sound-setting" class="toggle-button" aria-pressed="true">On</button></div><div class="setting-row"><div><strong>Visual quality</strong><p>Lower quality saves graphics power.</p></div><div class="quality-group" role="group" aria-label="Visual quality"><button id="quality-low" aria-pressed="false">Low</button><button id="quality-high" aria-pressed="true">High</button></div></div><p class="manual-footnote">Preferences are saved locally. Use Career &amp; Saves for multi-slot backups, audio channels, and difficulty presets.</p></dialog>
    <section id="unsupported-screen" class="screen-overlay" role="alert" hidden><div class="overlay-panel"><p class="eyebrow">GRAPHICS UNAVAILABLE</p><h2>A clearer view is needed.</h2><p>This game needs WebGL 2. Enable hardware acceleration in a current browser, or try another device.</p><button id="retry-graphics" class="secondary-button">Reload game</button></div></section>
  `;
}

export function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const value = document.getElementById(id);
  if (!value) throw new Error(`Missing interface element: ${id}`);
  return value as T;
}
