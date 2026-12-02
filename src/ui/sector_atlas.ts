import type { Mission, PilotProfile } from '../game/types';
import { getSector, SECTORS } from '../game/sectors';
import { generateMissionContracts } from '../game/missions';
import { getFaction } from '../game/factions';

export class SectorAtlasUI {
  private dialog: HTMLDialogElement;
  private selectedSectorId = 'first_light_belt';

  constructor(
    private getProfile: () => PilotProfile,
    private onLaunchContract: (mission: Mission) => void
  ) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'sector-atlas-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'sector-atlas-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    const profile = this.getProfile();
    const sector = getSector(this.selectedSectorId);
    const faction = getFaction(sector.faction);
    const contracts = generateMissionContracts(profile, sector.id);
    const discovered = profile.discoveredSectors.includes(sector.id);

    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">KEPLER EXPANSE · ORBITAL ROUTE PLANNER</span>
        <button class="icon-button" id="close-sector-atlas" aria-label="Close sector atlas">✕</button>
      </div>
      <h2 id="sector-atlas-title">Frontier Sector Map</h2>
      <div class="atlas-layout">
        <div class="atlas-canvas-wrap">
          <svg class="atlas-svg" viewBox="0 0 100 100" role="img" aria-label="Interactive orbital sector map">
            ${SECTORS.flatMap(node =>
              node.connectedTo.map(targetId => {
                const target = getSector(targetId);
                const visible = profile.discoveredSectors.includes(node.id) || profile.discoveredSectors.includes(target.id);
                return `<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}" stroke="${visible ? 'rgba(173,245,215,0.28)' : 'rgba(173,245,215,0.07)'}" stroke-width="0.6" stroke-dasharray="${visible ? '' : '1.5 1.5'}" />`;
              })
            ).join('')}
            ${SECTORS.map(node => {
              const isDisc = profile.discoveredSectors.includes(node.id);
              const isCleared = profile.clearedSectors.includes(node.id);
              const isSelected = node.id === this.selectedSectorId;
              const fill = isSelected ? '#e5b878' : isCleared ? '#adf5d7' : isDisc ? '#7aa899' : '#2a3734';
              return `
                <g class="atlas-node" data-sector-select="${node.id}" style="cursor:pointer">
                  <circle cx="${node.x}" cy="${node.y}" r="${isSelected ? 3.4 : 2.5}" fill="${fill}" stroke="#080c10" stroke-width="0.6" />
                  <text x="${node.x}" y="${node.y - 4.2}" text-anchor="middle" fill="${isDisc ? '#d7e6dc' : '#586a62'}" font-size="2.7">${isDisc ? node.name : 'UNCHARTED'}</text>
                </g>`;
            }).join('')}
          </svg>
        </div>
        <div class="atlas-details">
          <p class="eyebrow">${sector.region.toUpperCase()} · HAZARD ${'★'.repeat(sector.hazardLevel)}</p>
          <h3>${discovered ? sector.name : 'Uncharted Region'}</h3>
          <p class="muted-copy">${discovered ? sector.description : 'Clear connected inner sectors to reveal telemetry and safe jump routes.'}</p>
          <p class="faction-tag" style="color:${faction.color}">CONTROLLING FACTION: ${faction.name}</p>
          <p class="landmarks-line">LANDMARKS: ${discovered ? sector.landmarks.join(' · ') : 'Signal obscured'}</p>
          ${discovered ? `
            <h4>AVAILABLE CONTRACTS</h4>
            <div class="contract-list">
              ${contracts.map((c, idx) => `
                <div class="contract-card">
                  <div>
                    <strong>${c.mission.name}</strong>
                    <span>${c.mission.subtitle} · ${c.mission.rewardCredits} CR · ${c.mission.cores} targets</span>
                    ${c.encounterNote ? `<small>${c.encounterNote}</small>` : ''}
                  </div>
                  <button class="toggle-button" data-launch-contract="${idx}">LAUNCH</button>
                </div>
              `).join('')}
            </div>` : '<p class="muted-copy">Complete a contract in an adjacent sector to chart this region.</p>'}
        </div>
      </div>
    `;

    this.dialog.querySelector('#close-sector-atlas')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelectorAll<SVGGElement>('[data-sector-select]').forEach(el => {
      el.addEventListener('click', () => {
        this.selectedSectorId = el.dataset.sectorSelect!;
        this.render();
      });
    });
    this.dialog.querySelectorAll<HTMLButtonElement>('[data-launch-contract]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.launchContract);
        const offer = contracts[idx];
        if (offer) {
          this.dialog.close();
          this.onLaunchContract(offer.mission);
        }
      });
    });
  }
}
