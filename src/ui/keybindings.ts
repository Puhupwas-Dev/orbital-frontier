import {
  KEY_ACTIONS, bindingLabel, cloneBindings, defaultBindings, rebindKey, saveBindings,
  type KeyAction, type KeyBindings,
} from '../game/keybindings';
import { element } from './interface';

export class KeyboardEditor {
  private pending: KeyAction | null = null;
  private bindings: KeyBindings;
  private buttons = new Map<KeyAction, HTMLButtonElement>();
  private status: HTMLParagraphElement;
  private cancel: HTMLButtonElement;

  constructor(bindings: KeyBindings, private apply: (bindings: KeyBindings) => void) {
    this.bindings = cloneBindings(bindings);
    const section = document.createElement('details');
    section.className = 'keyboard-settings';
    const summary = document.createElement('summary');
    summary.textContent = 'Keyboard controls';
    section.append(summary);
    const explanation = document.createElement('p');
    explanation.textContent = 'Choose an action, then press its new key. Escape always pauses flight and cancels key capture. Touch and controller mappings stay available.';
    section.append(explanation);
    const list = document.createElement('div');
    list.className = 'binding-list';
    for (const action of KEY_ACTIONS) {
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = action.label;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.bindingAction = action.id;
      button.addEventListener('click', () => this.begin(action.id));
      this.buttons.set(action.id, button);
      row.append(label, button);
      list.append(row);
    }
    this.status = document.createElement('p');
    this.status.id = 'bindings-status';
    this.status.className = 'profile-status';
    this.status.setAttribute('role', 'status');
    this.cancel = document.createElement('button');
    this.cancel.type = 'button';
    this.cancel.textContent = 'Cancel key capture';
    this.cancel.hidden = true;
    this.cancel.addEventListener('click', () => this.stop('Key capture cancelled.'));
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.id = 'reset-bindings';
    reset.textContent = 'Restore default controls';
    reset.addEventListener('click', () => this.commit(defaultBindings(), 'Default keyboard controls restored.'));
    const actions = document.createElement('div');
    actions.className = 'profile-actions';
    actions.append(this.cancel, reset);
    section.append(list, this.status, actions);
    element('settings-dialog').append(section);
    element('settings-dialog').addEventListener('close', () => this.stop());
    section.addEventListener('toggle', () => { if (!section.open) this.stop(); });
    window.addEventListener('blur', () => this.stop());
    window.addEventListener('keydown', this.capture, true);
    this.render();
  }

  private begin(action: KeyAction): void {
    this.pending = action;
    this.cancel.hidden = false;
    this.status.textContent = `Press a key for ${KEY_ACTIONS.find(item => item.id === action)!.label.toLowerCase()}.`;
    this.render();
    this.buttons.get(action)?.focus();
  }

  private capture = (event: KeyboardEvent): void => {
    if (!this.pending || !element<HTMLDialogElement>('settings-dialog').open) return;
    // Preserve Tab navigation so the cancel button remains reachable without a mouse.
    if (event.code === 'Tab') return;
    if (['Enter', 'Space'].includes(event.code) && event.target instanceof HTMLButtonElement &&
      event.target !== this.buttons.get(this.pending)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.code === 'Escape') { this.stop('Key capture cancelled.'); return; }
    if (event.repeat) return;
    if (event.ctrlKey || event.altKey || event.metaKey) {
      this.status.textContent = 'Use a single key without Control, Alt or Command.';
      return;
    }
    const change = rebindKey(this.bindings, this.pending, event.code);
    if (!change.ok) { this.status.textContent = change.message; return; }
    const action = this.pending;
    this.commit(change.bindings, `Control updated to ${bindingLabel(change.bindings, action)}.`);
    this.buttons.get(action)?.focus();
  };

  private commit(bindings: KeyBindings, message: string): void {
    this.bindings = cloneBindings(bindings);
    this.apply(cloneBindings(bindings));
    const persisted = saveBindings(bindings);
    this.stop(persisted ? message : `${message} Browser storage is unavailable; this change lasts until reload.`);
  }

  private stop(message?: string): void {
    this.pending = null;
    this.cancel.hidden = true;
    if (message !== undefined) this.status.textContent = message;
    this.render();
  }

  private render(): void {
    for (const action of KEY_ACTIONS) {
      const button = this.buttons.get(action.id)!;
      const capturing = this.pending === action.id;
      button.textContent = capturing ? 'Press a key…' : bindingLabel(this.bindings, action.id);
      button.setAttribute('aria-label', `Change ${action.label.toLowerCase()} key; currently ${bindingLabel(this.bindings, action.id)}`);
      button.setAttribute('aria-pressed', String(capturing));
    }
  }
}
