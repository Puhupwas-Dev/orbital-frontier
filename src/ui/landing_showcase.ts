import type { PilotProfile } from '../game/types';
import { computeEffectiveShipStats, getShipDefinition } from '../game/progression';
import { getActiveChallenges } from '../game/challenges';

export function renderLandingShowcase(container: HTMLElement, profile: PilotProfile): void {
  const ship = getShipDefinition(profile.activeShip);
  const stats = computeEffectiveShipStats(profile);
  const challenges = getActiveChallenges();

  container.innerHTML = `
    <div class="showcase-strip" aria-label="Orbital telemetry summary">
      <div class="showcase-metric">
        <span>ACTIVE VESSEL</span>
        <strong>${(profile.appearance.shipName || ship.name).toUpperCase()} · ${ship.callsign}</strong>
      </div>
      <div class="showcase-metric">
        <span>CRUISE / TRACTOR</span>
        <strong>${stats.maxSpeed} m/s · ${stats.tractorRange} m</strong>
      </div>
      <div class="showcase-metric">
        <span>DAILY OBJECTIVE</span>
        <strong>${challenges[0]?.title ?? 'Surgical Approach'}</strong>
      </div>
      <div class="showcase-metric">
        <span>CHARTED SECTORS</span>
        <strong>${profile.discoveredSectors.length} / 10</strong>
      </div>
    </div>
  `;
}
