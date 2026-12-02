import type { FlightState } from '../game/types';
import { computeFlightComputer } from '../game/flight_computer';
import { estimateHullZones } from '../game/fleet_registry';

export function renderHullZoneSchematic(hullPct: number): string {
  const zones = estimateHullZones(hullPct);
  return `
    <div class="hull-schematic" aria-label="Ship hull zones">
      ${zones
        .map(
          z =>
            `<div class="hull-zone ${z.critical ? 'critical' : ''}"><span>${z.label}</span><strong>${z.integrity}%</strong></div>`
        )
        .join('')}
    </div>`;
}

export function formatFlightComputerBanner(state: FlightState): string {
  const fc = computeFlightComputer(state);
  const eta = Number.isFinite(fc.etaToStationSeconds) ? `${fc.etaToStationSeconds}s` : '--';
  return `STOP ${fc.stoppingDistanceMeters}m · ETA ${eta} · ${fc.fuelSufficientForReturn ? 'FUEL OK' : 'LOW FUEL'}`;
}

export class RecoveryChoiceModal {
  private dialog: HTMLDialogElement;

  constructor() {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'recovery-choice-dialog';
    this.dialog.className = 'modal';
    this.dialog.setAttribute('aria-labelledby', 'recovery-choice-title');
    document.body.appendChild(this.dialog);
  }

  prompt(
    optionalRemaining: number,
    onQuickReturn: () => void,
    onDeepSalvage: () => void
  ): void {
    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">DISPATCHER OPTION · RECOVERY CHOICE</span>
        <button class="icon-button" id="close-recovery-choice" aria-label="Close">✕</button>
      </div>
      <h2 id="recovery-choice-title">Primary targets secured.</h2>
      <p class="muted-copy">All required contract targets are aboard. Sensors still detect <strong>${optionalRemaining}</strong> high-value optional relic(s) in the outer belt.</p>
      <div class="dialogue-choices">
        <button class="primary-button" id="choice-quick-return">Return &amp; Dock Now</button>
        <button class="secondary-button" id="choice-deep-salvage">Hunt Optional Salvage (+Credits)</button>
      </div>
    `;
    this.dialog.showModal();
    this.dialog.querySelector('#close-recovery-choice')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelector('#choice-quick-return')?.addEventListener('click', () => {
      this.dialog.close();
      onQuickReturn();
    });
    this.dialog.querySelector('#choice-deep-salvage')?.addEventListener('click', () => {
      this.dialog.close();
      onDeepSalvage();
    });
  }
}
