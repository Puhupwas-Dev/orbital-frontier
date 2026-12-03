import type { DifficultySettings, Mission } from '../game/types';
import { scenarioToMissionAndDifficulty, TACTICAL_SCENARIOS } from '../game/tactical_scenarios';

export class TacticalScenariosUI {
  private dialog: HTMLDialogElement;

  constructor(private onDeploy: (mission: Mission, difficulty: DifficultySettings) => void) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'tactical-scenarios-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'tactical-scenarios-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">SIMULATION GAUNTLET · TACTICAL TRIALS</span>
        <button class="icon-button" id="close-tactical-scenarios" aria-label="Close tactical trials">✕</button>
      </div>
      <h2 id="tactical-scenarios-title">Tactical Scenarios &amp; Certification Trials</h2>
      <div class="story-grid">
        ${TACTICAL_SCENARIOS.map((sc, idx) => `
          <section class="hangar-card">
            <p class="eyebrow">${sc.difficultyPreset.toUpperCase()} · ${sc.rewardCredits} CR</p>
            <h3>${sc.title}</h3>
            <p class="muted-copy">${sc.briefing}</p>
            <ul class="record-list">
              ${sc.rules.map(r => `<li><span>• ${r}</span></li>`).join('')}
            </ul>
            <button class="toggle-button" data-deploy-scenario="${idx}">DEPLOY TRIAL</button>
          </section>
        `).join('')}
      </div>
    `;

    this.dialog.querySelector('#close-tactical-scenarios')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelectorAll<HTMLButtonElement>('[data-deploy-scenario]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sc = TACTICAL_SCENARIOS[Number(btn.dataset.deployScenario)];
        if (!sc) return;
        const { mission, difficulty } = scenarioToMissionAndDifficulty(sc);
        this.dialog.close();
        this.onDeploy(mission, difficulty);
      });
    });
  }
}
