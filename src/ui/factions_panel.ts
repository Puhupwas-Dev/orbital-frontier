import type { Mission, PilotProfile } from '../game/types';
import { applyDialogueChoice, DIALOGUE_SCENES, FACTIONS, getFactionTier } from '../game/factions';
import { CAMPAIGN_CHAPTERS, ENVIRONMENTAL_LOGS, nextCampaignChapter } from '../game/campaign';
import { getSector } from '../game/sectors';

export class FactionsStoryUI {
  private dialog: HTMLDialogElement;
  private activeDialogueIndex = 0;
  private lastReply = '';

  constructor(
    private getProfile: () => PilotProfile,
    private onUpdate: () => void,
    private onLaunchCampaign: (mission: Mission) => void
  ) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'factions-story-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'factions-story-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.lastReply = '';
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    const profile = this.getProfile();
    const nextChapter = nextCampaignChapter(profile);
    const dialogue = DIALOGUE_SCENES[this.activeDialogueIndex % DIALOGUE_SCENES.length];

    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">FRONTIER NETWORK · FACTIONS &amp; CAMPAIGN</span>
        <button class="icon-button" id="close-factions-story" aria-label="Close factions and story">✕</button>
      </div>
      <h2 id="factions-story-title">The Kepler Anomaly &amp; Factions</h2>

      <div class="story-grid">
        <section class="hangar-card">
          <h3>01 / FACTION REPUTATION</h3>
          <div class="faction-list">
            ${FACTIONS.map(f => {
              const rep = profile.reputation[f.id] ?? 0;
              const tier = getFactionTier(rep, f.id);
              const pct = Math.min(100, Math.round((rep / 120) * 100));
              return `
                <div class="faction-row">
                  <div class="faction-head">
                    <strong style="color:${f.color}">${f.name}</strong>
                    <span>REP ${rep} · TIER ${tier}</span>
                  </div>
                  <p>${f.description}</p>
                  <div class="meter-track"><span style="width:${pct}%;background:${f.color}"></span></div>
                </div>`;
            }).join('')}
          </div>
        </section>

        <section class="hangar-card">
          <h3>02 / CAMPAIGN: THE KEPLER ANOMALY (${profile.campaignProgress}/5)</h3>
          <div class="campaign-list">
            ${CAMPAIGN_CHAPTERS.map(ch => {
              const done = profile.campaignProgress >= ch.chapter;
              const current = nextChapter?.chapter === ch.chapter;
              return `
                <div class="campaign-row ${done ? 'done' : current ? 'current' : 'locked'}">
                  <div>
                    <strong>CH ${ch.chapter}: ${ch.title}</strong>
                    <p>${ch.briefing}</p>
                    ${done ? `<small>Consequence: ${ch.consequenceNote}</small>` : ''}
                  </div>
                  ${current ? `<button class="toggle-button" data-launch-chapter="${ch.chapter}">DEPLOY</button>` : `<span>${done ? 'CLEARED' : 'LOCKED'}</span>`}
                </div>`;
            }).join('')}
          </div>
        </section>

        <section class="hangar-card">
          <h3>03 / CHARACTER COMMS</h3>
          <div class="dialogue-box">
            <p class="eyebrow">${dialogue.speaker} · ${dialogue.role}</p>
            <blockquote>“${dialogue.text}”</blockquote>
            ${this.lastReply ? `<p class="dialogue-reply">→ ${this.lastReply}</p>` : ''}
            <div class="dialogue-choices">
              ${(dialogue.choices ?? []).map(c => `<button class="toggle-button" data-choice-id="${c.id}">${c.label}</button>`).join('')}
            </div>
            <button class="text-button" id="next-dialogue-scene">Next transmission →</button>
          </div>
        </section>

        <section class="hangar-card">
          <h3>04 / ENVIRONMENTAL FLIGHT LOGS</h3>
          <div class="log-list">
            ${ENVIRONMENTAL_LOGS.map(log => {
              const unlocked = profile.discoveredLogs.includes(log.id);
              return `
                <div class="log-entry">
                  <strong>${unlocked ? log.title : 'Encrypted Flight Log'}</strong>
                  <span>${log.timestamp} · ${getSector(log.sectorId).name}</span>
                  <p>${unlocked ? log.excerpt : 'Fly near orbital landmarks in this sector to decrypt.'}</p>
                </div>`;
            }).join('')}
          </div>
        </section>
      </div>
    `;

    this.dialog.querySelector('#close-factions-story')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelector('#next-dialogue-scene')?.addEventListener('click', () => {
      this.activeDialogueIndex = (this.activeDialogueIndex + 1) % DIALOGUE_SCENES.length;
      this.lastReply = '';
      this.render();
    });

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-choice-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = applyDialogueChoice(profile, dialogue.id, btn.dataset.choiceId!);
        if (chosen) {
          this.lastReply = chosen.reply;
          this.onUpdate();
          this.render();
        }
      });
    });

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-launch-chapter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chNum = Number(btn.dataset.launchChapter);
        const ch = CAMPAIGN_CHAPTERS.find(c => c.chapter === chNum);
        if (!ch) return;
        const sector = getSector(ch.sectorId);
        this.dialog.close();
        this.onLaunchCampaign({
          id: 'campaign',
          name: `CH ${ch.chapter}: ${ch.title}`,
          subtitle: 'Campaign operation',
          category: ch.missionCategory,
          faction: ch.faction,
          sectorId: ch.sectorId,
          description: ch.briefing,
          cores: 4 + ch.chapter,
          optionalTargets: 2,
          duration: 330,
          asteroids: 80 + sector.hazardLevel * 20,
          spread: 280 + ch.chapter * 15,
          seed: sector.seed ^ (ch.chapter * 777),
          rewardCredits: ch.rewardCredits,
          chainId: 'kepler_anomaly',
          chainStep: ch.chapter,
        });
      });
    });
  }
}
