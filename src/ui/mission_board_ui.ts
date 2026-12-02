import type { FactionId, Mission, PilotProfile } from '../game/types';
import { buildMissionFromChainStep, MISSION_CHAINS } from '../content/contracts_catalog';
import { getFaction } from '../game/factions';

export class MissionBoardUI {
  private dialog: HTMLDialogElement;
  private filterFaction: FactionId | 'all' = 'all';

  constructor(
    private getProfile: () => PilotProfile,
    private onLaunchMission: (mission: Mission) => void
  ) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'mission-board-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'mission-board-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    const profile = this.getProfile();
    const chains = MISSION_CHAINS.filter(c => this.filterFaction === 'all' || c.faction === this.filterFaction);

    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">KEPLER DISPATCH · EXPEDITION CHAINS</span>
        <button class="icon-button" id="close-mission-board" aria-label="Close mission board">✕</button>
      </div>
      <h2 id="mission-board-title">Mission Chains &amp; Operations</h2>
      <div class="preset-row">
        <button class="toggle-button" data-mb-faction="all" aria-pressed="${this.filterFaction === 'all'}">ALL FACTIONS</button>
        ${(['survey_corps', 'rescue_authority', 'salvagers_guild', 'station_authority'] as FactionId[]).map(f => `<button class="toggle-button" data-mb-faction="${f}" aria-pressed="${this.filterFaction === f}">${getFaction(f).shortName}</button>`).join('')}
      </div>
      <div class="story-grid">
        ${chains.map(chain => {
          const faction = getFaction(chain.faction);
          return `
            <section class="hangar-card">
              <p class="eyebrow" style="color:${faction.color}">${faction.name} · ${chain.character}</p>
              <h3>${chain.title}</h3>
              <p class="muted-copy">${chain.summary}</p>
              <div class="contract-list">
                ${chain.steps.map((step, idx) => `
                  <div class="contract-card">
                    <div>
                      <strong>LEG ${step.step}: ${step.title}</strong>
                      <span>${step.category.toUpperCase()} · ${step.cores} targets · ${step.rewardCredits} CR</span>
                      <small>${step.briefing}</small>
                    </div>
                    <button class="toggle-button" data-chain-id="${chain.id}" data-step-idx="${idx}">DEPLOY</button>
                  </div>
                `).join('')}
              </div>
            </section>
          `;
        }).join('')}
      </div>
      <p class="manual-footnote">Active pilot: ${profile.callsign} · Rank ${profile.rank} · ${profile.credits.toLocaleString()} CR</p>
    `;

    this.dialog.querySelector('#close-mission-board')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelectorAll<HTMLButtonElement>('[data-mb-faction]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.filterFaction = btn.dataset.mbFaction as FactionId | 'all';
        this.render();
      });
    });
    this.dialog.querySelectorAll<HTMLButtonElement>('[data-chain-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chain = MISSION_CHAINS.find(c => c.id === btn.dataset.chainId);
        if (!chain) return;
        const mission = buildMissionFromChainStep(chain, Number(btn.dataset.stepIdx));
        if (mission) {
          this.dialog.close();
          this.onLaunchMission(mission);
        }
      });
    });
  }
}
