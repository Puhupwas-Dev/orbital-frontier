import { diagnoseError } from '../game/performance';

export class ErrorRecoveryUI {
  private dialog: HTMLDialogElement;

  constructor(private onSafeReset: () => void) {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'error-recovery-dialog';
    this.dialog.className = 'modal';
    this.dialog.setAttribute('aria-labelledby', 'error-recovery-title');
    document.body.appendChild(this.dialog);
  }

  open(kind: 'webgl' | 'storage' | 'audio'): void {
    const diag = diagnoseError(kind);
    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">SYSTEM DIAGNOSTICS &amp; RECOVERY</span>
        <button class="icon-button" id="close-error-recovery" aria-label="Close diagnostics">✕</button>
      </div>
      <h2 id="error-recovery-title">${diag.title}</h2>
      <p class="muted-copy">${diag.explanation}</p>
      <div class="manual-steps">
        ${diag.steps.map((step, i) => `<div><span>0${i + 1}</span><p>${step}</p></div>`).join('')}
      </div>
      <div class="dialogue-choices">
        <button class="primary-button" id="diag-safe-reset">Restore Safe Defaults</button>
        <button class="secondary-button" id="diag-reload">Reload Application</button>
      </div>
    `;
    this.dialog.showModal();
    this.dialog.querySelector('#close-error-recovery')?.addEventListener('click', () => this.dialog.close());
    this.dialog.querySelector('#diag-safe-reset')?.addEventListener('click', () => {
      this.onSafeReset();
      this.dialog.close();
    });
    this.dialog.querySelector('#diag-reload')?.addEventListener('click', () => window.location.reload());
  }
}
