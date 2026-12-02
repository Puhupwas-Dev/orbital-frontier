import { CODEX_ENTRIES, searchCodex, type CodexCategory } from '../content/codex';

export class CodexModalUI {
  private dialog: HTMLDialogElement;
  private query = '';
  private category: CodexCategory | 'all' = 'all';
  private selectedId = CODEX_ENTRIES[0].id;

  constructor() {
    this.dialog = document.createElement('dialog');
    this.dialog.id = 'codex-dialog';
    this.dialog.className = 'modal wide-modal';
    this.dialog.setAttribute('aria-labelledby', 'codex-title');
    document.body.appendChild(this.dialog);
  }

  open(): void {
    this.render();
    this.dialog.showModal();
  }

  render(): void {
    const items = searchCodex(this.query, this.category === 'all' ? undefined : this.category);
    const active = items.find(e => e.id === this.selectedId) ?? items[0] ?? null;

    this.dialog.innerHTML = `
      <div class="dialog-heading">
        <span class="eyebrow">KEPLER ARCHIVE · FRONTIER CODEX</span>
        <button class="icon-button" id="close-codex" aria-label="Close codex">✕</button>
      </div>
      <h2 id="codex-title">Frontier Codex &amp; Flight Reference</h2>
      <div class="codex-toolbar">
        <input id="codex-search" type="search" placeholder="Search vessels, hazards, protocols..." value="${this.query}">
        <div class="preset-row">
          ${(['all', 'vessels', 'protocols', 'hazards', 'anomalies'] as const).map(cat => `<button class="toggle-button" data-codex-cat="${cat}" aria-pressed="${this.category === cat}">${cat.toUpperCase()}</button>`).join('')}
        </div>
      </div>
      <div class="atlas-layout">
        <div class="ship-list">
          ${items.length === 0 ? '<p class="muted-copy">No matching codex entries.</p>' : items.map(item => `
            <button class="ship-option ${active?.id === item.id ? 'selected' : ''}" data-codex-entry="${item.id}">
              <div>
                <strong>${item.title}</strong>
                <span>${item.category.toUpperCase()} · CLEARANCE ${item.clearanceLevel}</span>
              </div>
              <span>→</span>
            </button>
          `).join('')}
        </div>
        <div class="hangar-card">
          ${active ? `
            <p class="eyebrow">${active.category.toUpperCase()} · ${active.subtitle}</p>
            <h3>${active.title}</h3>
            <p class="muted-copy">${active.summary}</p>
            ${active.sections.map(sec => `
              <h4>${sec.heading.toUpperCase()}</h4>
              <p class="muted-copy">${sec.body}</p>
            `).join('')}
          ` : '<p class="muted-copy">Select an entry to read.</p>'}
        </div>
      </div>
    `;

    this.dialog.querySelector('#close-codex')?.addEventListener('click', () => this.dialog.close());
    const search = this.dialog.querySelector<HTMLInputElement>('#codex-search');
    search?.addEventListener('input', () => {
      this.query = search.value;
      this.render();
      const refocused = this.dialog.querySelector<HTMLInputElement>('#codex-search');
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(this.query.length, this.query.length);
      }
    });
    this.dialog.querySelectorAll<HTMLButtonElement>('[data-codex-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.category = btn.dataset.codexCat as CodexCategory | 'all';
        this.render();
      });
    });
    this.dialog.querySelectorAll<HTMLButtonElement>('[data-codex-entry]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.selectedId = btn.dataset.codexEntry!;
        this.render();
      });
    });
  }
}
