import type { PilotProfile } from '../game/types';
import { createSignalPuzzle, evaluateSignalMatch, type SignalPuzzle } from '../game/signal_decoder';

export class SignalDecoderUI {
  private dialog: HTMLDialogElement;
  private puzzle: SignalPuzzle;

  constructor(
    private getProfile: () => PilotProfile,
    private onUpdate: () => void,
    private onToast: (msg: string) => void
  ) {
    this.puzzle = createSignalPuzzle(412);
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'signal-decoder-dialog';
    this.dialog.className = 'modal';
    this.dialog.setAttribute('aria-labelledby', 'signal-decoder-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.puzzle = createSignalPuzzle(Math.floor(Date.now() / 1000) % 997);
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    const match = evaluateSignalMatch(this.puzzle);
    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">SURVEY CORPS · HARMONIC DECODER</span>
        <button class="icon-button" id="close-signal-decoder" aria-label="Close decoder">✕</button>
      </div>
      <h2 id="signal-decoder-title">Anomaly Signal Triangulation</h2>
      <p class="muted-copy">Align frequency and phase until signal clarity locks at 95%+ to extract encrypted orbital telemetry.</p>
      <div class="hangar-card">
        <div class="power-head">
          <span>SIGNAL CLARITY: ${match.clarityPct}%</span>
          <strong>${match.hint}</strong>
        </div>
        <div class="meter-track"><span style="width:${match.clarityPct}%"></span></div>
        <div class="appearance-form" style="margin-top:16px">
          <label>Carrier Frequency (${this.puzzle.currentFrequencyHz} Hz)
            <input id="sig-freq" type="range" min="5" max="95" value="${this.puzzle.currentFrequencyHz}">
          </label>
          <label>Phase Angle (${this.puzzle.currentPhaseDeg}°)
            <input id="sig-phase" type="range" min="0" max="359" value="${this.puzzle.currentPhaseDeg}">
          </label>
        </div>
      </div>
      <div class="dialogue-choices" style="margin-top:16px">
        <button class="primary-button" id="claim-signal-btn" ${match.locked ? '' : 'disabled'}>Extract Telemetry (+${this.puzzle.rewardCredits} CR)</button>
      </div>
    `;

    this.dialog.querySelector('#close-signal-decoder')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelector<HTMLInputElement>('#sig-freq')?.addEventListener('input', e => {
      this.puzzle.currentFrequencyHz = Number((e.target as HTMLInputElement).value);
      this.render();
    });
    this.dialog.querySelector<HTMLInputElement>('#sig-phase')?.addEventListener('input', e => {
      this.puzzle.currentPhaseDeg = Number((e.target as HTMLInputElement).value);
      this.render();
    });
    this.dialog.querySelector('#claim-signal-btn')?.addEventListener('click', () => {
      const profile = this.getProfile();
      profile.credits += this.puzzle.rewardCredits;
      this.onUpdate();
      this.onToast(`Signal decoded! +${this.puzzle.rewardCredits} CR credited.`);
      this.dialog.close();
    });
  }
}
