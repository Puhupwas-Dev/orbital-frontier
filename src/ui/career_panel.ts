import type { AudioChannels, DifficultyPreset, DifficultySettings, PerformanceSettings, PilotProfile } from '../game/types';
import { CERTIFICATIONS } from '../game/progression';
import { EXPANDED_ACHIEVEMENTS, getActiveChallenges } from '../game/challenges';
import { deleteSaveSlot, listSaveSlots, loadFromSlot, saveToSlot } from '../game/saves';
import { applyDifficultyPreset, describeDifficulty } from '../game/difficulty';
import { PERFORMANCE_PRESETS } from '../game/performance';

export interface CareerCallbacks {
  onProfileReplaced: (profile: PilotProfile, difficulty: DifficultySettings) => void;
  onDifficultyChange: (difficulty: DifficultySettings) => void;
  onAudioChange: (channels: AudioChannels) => void;
  onPerformanceChange: (perf: PerformanceSettings) => void;
  onToast: (msg: string) => void;
}

export class CareerAndSavesUI {
  private dialog: HTMLDialogElement;

  constructor(
    private getProfile: () => PilotProfile,
    private getDifficulty: () => DifficultySettings,
    private getAudio: () => AudioChannels,
    private getPerformance: () => PerformanceSettings,
    private callbacks: CareerCallbacks
  ) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'career-saves-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'career-saves-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    const profile = this.getProfile();
    const diff = this.getDifficulty();
    const audio = this.getAudio();
    const perf = this.getPerformance();
    const challenges = getActiveChallenges();
    const slots = listSaveSlots();

    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">PILOT RECORD · CHALLENGES · SAVE SLOTS</span>
        <button class="icon-button" id="close-career-saves" aria-label="Close pilot career">✕</button>
      </div>
      <h2 id="career-saves-title">${profile.callsign} — Rank ${profile.rank}</h2>
      <p class="muted-copy">XP: ${profile.xp.toLocaleString()} · Contracts: ${profile.totalContracts} · Rescues: ${profile.rescuedPilots} · Relics: ${profile.totalOptionalCargo}</p>

      <div class="story-grid">
        <section class="hangar-card">
          <h3>01 / PILOT CERTIFICATIONS</h3>
          <div class="cert-list">
            ${CERTIFICATIONS.map(c => {
              const earned = profile.certifications[c.track] >= c.tier;
              return `
                <div class="cert-row ${earned ? 'earned' : ''}">
                  <div>
                    <strong>${c.title} (${c.track.toUpperCase()} T${c.tier})</strong>
                    <p>${c.requirement} · Reward: ${c.rewardCredits} CR (${c.rewardTitle})</p>
                  </div>
                  <span>${earned ? 'CERTIFIED' : 'LOCKED'}</span>
                </div>`;
            }).join('')}
          </div>
        </section>

        <section class="hangar-card">
          <h3>02 / DAILY &amp; WEEKLY CHALLENGES</h3>
          <div class="cert-list">
            ${challenges.map(ch => {
              const done = profile.completedChallenges.includes(ch.id);
              return `
                <div class="cert-row ${done ? 'earned' : ''}">
                  <div>
                    <strong>[${ch.scope.toUpperCase()}] ${ch.title}</strong>
                    <p>${ch.description} · Reward: ${ch.rewardLabel}</p>
                  </div>
                  <span>${done ? 'CLAIMED' : 'ACTIVE'}</span>
                </div>`;
            }).join('')}
          </div>
          <h4>ACHIEVEMENTS</h4>
          <div class="cert-list">
            ${EXPANDED_ACHIEVEMENTS.map(a => {
              const done = profile.completedChallenges.includes(`ach:${a.id}`);
              return `
                <div class="cert-row ${done ? 'earned' : ''}">
                  <div>
                    <strong>${a.title}</strong>
                    <p>${a.description}</p>
                  </div>
                  <span>${done ? 'UNLOCKED' : `${a.rewardCredits} CR`}</span>
                </div>`;
            }).join('')}
          </div>
        </section>

        <section class="hangar-card">
          <h3>03 / DIFFICULTY &amp; ASSISTANCE</h3>
          <p class="muted-copy">${describeDifficulty(diff)}</p>
          <div class="preset-row">
            ${(['cadet', 'frontier', 'veteran', 'hardcore'] as Exclude<DifficultyPreset, 'custom'>[]).map(p => `<button class="toggle-button" data-diff-preset="${p}" aria-pressed="${diff.preset === p}">${p.toUpperCase()}</button>`).join('')}
          </div>
          <div class="appearance-form">
            <label>Hazard Density (${diff.hazardIntensity.toFixed(2)}x) <input id="diff-hazard" type="range" min="0.5" max="2.0" step="0.1" value="${diff.hazardIntensity}"></label>
            <label>Mission Timer (${diff.timerMultiplier.toFixed(2)}x) <input id="diff-timer" type="range" min="0.6" max="1.6" step="0.1" value="${diff.timerMultiplier}"></label>
            <label>Collision Damage (${diff.damageMultiplier.toFixed(2)}x) <input id="diff-damage" type="range" min="0.25" max="2.0" step="0.15" value="${diff.damageMultiplier}"></label>
            <label><input id="diff-dock-assist" type="checkbox" ${diff.dockingAssist ? 'checked' : ''}> Docking Corridor Assist</label>
            <label><input id="diff-flight-assist" type="checkbox" ${diff.flightAssist ? 'checked' : ''}> Flight Drift Stabilizer</label>
          </div>
        </section>

        <section class="hangar-card">
          <h3>04 / SAVE SLOTS, AUDIO &amp; PERFORMANCE</h3>
          <div class="slot-actions">
            ${(['slot_1', 'slot_2', 'slot_3'] as const).map(slotId => {
              const meta = slots.find(s => s.slotId === slotId);
              return `
                <div class="slot-row">
                  <div>
                    <strong>${slotId.replace('_', ' ').toUpperCase()}</strong>
                    <span>${meta ? `${meta.callsign} · Rank ${meta.rank} · ${meta.credits} CR` : 'Empty slot'}</span>
                  </div>
                  <div class="slot-btns">
                    <button class="toggle-button" data-save-slot="${slotId}">SAVE</button>
                    <button class="toggle-button" data-load-slot="${slotId}" ${meta ? '' : 'disabled'}>LOAD</button>
                    <button class="toggle-button" data-del-slot="${slotId}" ${meta ? '' : 'disabled'}>DEL</button>
                  </div>
                </div>`;
            }).join('')}
          </div>
          <div class="appearance-form">
            <label>Music Volume (${Math.round(audio.music * 100)}%) <input id="ch-music" type="range" min="0" max="1" step="0.05" value="${audio.music}"></label>
            <label>SFX Volume (${Math.round(audio.sfx * 100)}%) <input id="ch-sfx" type="range" min="0" max="1" step="0.05" value="${audio.sfx}"></label>
            <label>Radio Volume (${Math.round(audio.radio * 100)}%) <input id="ch-radio" type="range" min="0" max="1" step="0.05" value="${audio.radio}"></label>
            <label><input id="ch-subtitles" type="checkbox" ${audio.subtitles ? 'checked' : ''}> Radio Subtitles</label>
            <label>Graphics Preset
              <select id="perf-preset">
                ${(['low', 'medium', 'high', 'ultra'] as PerformanceSettings['preset'][]).map(p => `<option value="${p}" ${perf.preset === p ? 'selected' : ''}>${p.toUpperCase()}</option>`).join('')}
              </select>
            </label>
            <label><input id="perf-adaptive" type="checkbox" ${perf.adaptiveQuality ? 'checked' : ''}> Adaptive Effect Reduction</label>
          </div>
        </section>
      </div>
    `;

    this.dialog.querySelector('#close-career-saves')?.addEventListener('click', () => this.dialog.close());

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-diff-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = applyDifficultyPreset(btn.dataset.diffPreset as Exclude<DifficultyPreset, 'custom'>);
        this.callbacks.onDifficultyChange(next);
        this.render();
      });
    });

    const updateCustomDiff = () => {
      const next: DifficultySettings = {
        preset: 'custom',
        hazardIntensity: Number(this.dialog.querySelector<HTMLInputElement>('#diff-hazard')?.value ?? diff.hazardIntensity),
        timerMultiplier: Number(this.dialog.querySelector<HTMLInputElement>('#diff-timer')?.value ?? diff.timerMultiplier),
        damageMultiplier: Number(this.dialog.querySelector<HTMLInputElement>('#diff-damage')?.value ?? diff.damageMultiplier),
        dockingAssist: Boolean(this.dialog.querySelector<HTMLInputElement>('#diff-dock-assist')?.checked),
        flightAssist: Boolean(this.dialog.querySelector<HTMLInputElement>('#diff-flight-assist')?.checked),
        emergencyFrequency: diff.emergencyFrequency,
      };
      this.callbacks.onDifficultyChange(next);
    };
    this.dialog.querySelectorAll('#diff-hazard, #diff-timer, #diff-damage, #diff-dock-assist, #diff-flight-assist').forEach(el => {
      el.addEventListener('change', () => { updateCustomDiff(); this.render(); });
    });

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-save-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = saveToSlot(btn.dataset.saveSlot!, profile, diff);
        this.callbacks.onToast(res.ok ? 'Saved to slot.' : res.error ?? 'Save failed.');
        this.render();
      });
    });

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-load-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = loadFromSlot(btn.dataset.loadSlot!);
        this.callbacks.onProfileReplaced(res.profile, res.difficulty);
        this.callbacks.onToast(res.ok ? 'Save slot loaded.' : res.error ?? 'Loaded fallback.');
        this.render();
      });
    });

    this.dialog.querySelectorAll<HTMLButtonElement>('[data-del-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        deleteSaveSlot(btn.dataset.delSlot!);
        this.callbacks.onToast('Save slot cleared.');
        this.render();
      });
    });

    const updateAudio = () => {
      this.callbacks.onAudioChange({
        master: audio.master,
        music: Number(this.dialog.querySelector<HTMLInputElement>('#ch-music')?.value ?? audio.music),
        sfx: Number(this.dialog.querySelector<HTMLInputElement>('#ch-sfx')?.value ?? audio.sfx),
        radio: Number(this.dialog.querySelector<HTMLInputElement>('#ch-radio')?.value ?? audio.radio),
        subtitles: Boolean(this.dialog.querySelector<HTMLInputElement>('#ch-subtitles')?.checked),
      });
    };
    this.dialog.querySelectorAll('#ch-music, #ch-sfx, #ch-radio, #ch-subtitles').forEach(el => {
      el.addEventListener('change', () => { updateAudio(); this.render(); });
    });

    this.dialog.querySelector<HTMLSelectElement>('#perf-preset')?.addEventListener('change', e => {
      const preset = (e.target as HTMLSelectElement).value as PerformanceSettings['preset'];
      this.callbacks.onPerformanceChange({ ...PERFORMANCE_PRESETS[preset] });
      this.render();
    });
    this.dialog.querySelector<HTMLInputElement>('#perf-adaptive')?.addEventListener('change', e => {
      this.callbacks.onPerformanceChange({ ...perf, adaptiveQuality: (e.target as HTMLInputElement).checked });
    });
  }
}
