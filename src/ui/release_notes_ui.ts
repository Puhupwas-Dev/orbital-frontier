import { CONTROLLER_PROFILES } from '../game/controller_profiles';

export class ReleaseReadinessUI {
  private dialog: HTMLDialogElement;

  constructor() {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'release-info-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'release-info-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">RELEASE NOTES · INPUT PROFILES · PROVENANCE</span>
        <button class="icon-button" id="close-release-info" aria-label="Close">✕</button>
      </div>
      <h2 id="release-info-title">Orbital Frontier v1.0 — Frontier Expansion</h2>
      <div class="story-grid">
        <section class="hangar-card">
          <h3>CONTROLLER &amp; TOUCH PROFILES</h3>
          <div class="cert-list">
            ${CONTROLLER_PROFILES.map(p => `
              <div class="cert-row">
                <div>
                  <strong>${p.name}</strong>
                  <p>${p.description} · Deadzone ${Math.round(p.deadzone * 100)}% (${p.responseCurve})</p>
                </div>
                <span>${p.mappings.tractorButton}</span>
              </div>
            `).join('')}
          </div>
        </section>
        <section class="hangar-card">
          <h3>SUPPORTED PLATFORMS &amp; ASSETS</h3>
          <p class="muted-copy">Tested on desktop Chromium, Firefox, Safari, and mobile touch viewports with WebGL 2.</p>
          <p class="muted-copy">All 3D geometry, procedural planet shaders, particle textures, and synthesized Web Audio soundscapes are generated in-code with zero external copyrighted assets.</p>
          <p class="muted-copy">Accessibility: color-independent HUD indicators, scalable text, remappable keyboard bindings, reduced-motion mode, and high-contrast cockpit mode.</p>
        </section>
      </div>
    `;
    this.dialog.showModal();
    this.dialog.querySelector('#close-release-info')?.addEventListener('click', () => this.dialog.close());
  }
}
