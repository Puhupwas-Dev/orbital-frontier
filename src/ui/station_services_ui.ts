import type { PilotProfile } from '../game/types';
import {
  decodeBlackBoxPacket,
  executeHullRepair,
  getSectorMarketBoard,
  quoteCryoRefuel,
  quoteHullRepair,
} from '../game/station_services';

export class StationServicesUI {
  private dialog: HTMLDialogElement;
  private lastMessage = '';
  private simulatedHull = 82;
  private simulatedFuel = 74;

  constructor(
    private getProfile: () => PilotProfile,
    private onUpdate: () => void,
    private onToast: (msg: string) => void
  ) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'station-services-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'station-services-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.lastMessage = '';
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    const profile = this.getProfile();
    const repair = quoteHullRepair(this.simulatedHull, 100, profile);
    const refuel = quoteCryoRefuel(this.simulatedFuel, 100, profile);
    const market = getSectorMarketBoard(profile.discoveredSectors[0] ?? 'first_light_belt', profile.totalContracts + 42);

    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">KEPLER CENTRAL · DOCKYARD SERVICES</span>
        <button class="icon-button" id="close-station-services" aria-label="Close station services">✕</button>
      </div>
      <h2 id="station-services-title">Station Services &amp; Salvage Exchange</h2>
      <p class="muted-copy">Available Balance: <strong>${profile.credits.toLocaleString()} CR</strong> · Discount Tier: ${repair.discountPct}%</p>
      ${this.lastMessage ? `<p class="dialogue-reply">${this.lastMessage}</p>` : ''}

      <div class="story-grid">
        <section class="hangar-card">
          <h3>01 / MAINTENANCE GANTRY</h3>
          <div class="upgrade-row">
            <div>
              <strong>Hull Structural Integrity (${this.simulatedHull}/100)</strong>
              <p>Restore ${repair.missingHull}% plating · ${repair.finalCost} CR (${repair.discountPct}% faction discount)</p>
            </div>
            <button class="toggle-button" id="svc-repair-hull" ${repair.missingHull === 0 ? 'disabled' : ''}>REPAIR</button>
          </div>
          <div class="upgrade-row">
            <div>
              <strong>Cryo-Fuel Reserve (${this.simulatedFuel}/100)</strong>
              <p>Top off ${refuel.missingFuel} units · ${refuel.cost} CR</p>
            </div>
            <button class="toggle-button" id="svc-refuel" ${refuel.missingFuel === 0 ? 'disabled' : ''}>REFUEL</button>
          </div>
          <div class="upgrade-row">
            <div>
              <strong>Black-Box Telemetry Decoder</strong>
              <p>Decrypt recovered orbital telemetry packets for credits and faction standing.</p>
            </div>
            <button class="toggle-button" id="svc-decode-packet">DECODE</button>
          </div>
        </section>

        <section class="hangar-card">
          <h3>02 / SECTOR SALVAGE EXCHANGE</h3>
          <div class="cert-list">
            ${market.map(m => `
              <div class="cert-row">
                <div>
                  <strong>${m.label}</strong>
                  <p>Trend: ${m.trend.replace('_', ' ').toUpperCase()} (${m.sectorBonusPct >= 0 ? '+' : ''}${m.sectorBonusPct}%)</p>
                </div>
                <span>${m.unitPrice} CR</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    this.dialog.querySelector('#close-station-services')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelector('#svc-repair-hull')?.addEventListener('click', () => {
      const res = executeHullRepair(this.simulatedHull, 100, profile);
      if (res.ok) {
        this.simulatedHull = res.newHull;
        this.lastMessage = `Hull restored to 100%. Paid ${res.costPaid} CR.`;
        this.onUpdate();
      } else {
        this.onToast(res.reason ?? 'Repair failed.');
      }
      this.render();
    });
    this.dialog.querySelector('#svc-refuel')?.addEventListener('click', () => {
      if (profile.credits < refuel.cost) {
        this.onToast('Insufficient credits for cryo-fuel top-off.');
        return;
      }
      profile.credits -= refuel.cost;
      this.simulatedFuel = 100;
      this.lastMessage = `Cryo-fuel tanks topped off. Paid ${refuel.cost} CR.`;
      this.onUpdate();
      this.render();
    });
    this.dialog.querySelector('#svc-decode-packet')?.addEventListener('click', () => {
      const res = decodeBlackBoxPacket(Date.now() % 997, profile);
      this.lastMessage = res.summary;
      this.onUpdate();
      this.render();
    });
  }
}
