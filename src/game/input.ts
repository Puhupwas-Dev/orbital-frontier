import type { FlightInput } from './model';
import { GamepadReader } from './gamepad';
import { actionHeld, boundAction, cloneBindings, readBindings, shortcutCode, type KeyAction, type KeyBindings } from './keybindings';

export class FlightControls {
  private keys = new Set<string>();
  private touches = new Map<number, string>();
  active = false;
  readonly gamepad = new GamepadReader();
  steeringSensitivity = 1;
  invertSteering = false;
  bindings = readBindings();

  constructor(private onShortcut: (key: string) => void) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.clear);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear(); });
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.code !== 'Escape' && event.target instanceof HTMLElement && event.target.closest('input, select, textarea, [contenteditable="true"]')) return;
    const action = boundAction(this.bindings, event.code);
    if (this.active && (action || event.code === 'Escape')) event.preventDefault();
    this.keys.add(event.code);
    const shortcut = event.code === 'Escape' ? 'Escape' : action ? shortcutCode(action) : undefined;
    if (!event.repeat && shortcut) this.onShortcut(shortcut);
    if (!event.repeat && ['KeyG', 'KeyR', 'KeyV', 'KeyB', 'Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(event.code)) {
      this.onShortcut(event.code);
    }
  };

  private onKeyUp = (event: KeyboardEvent): void => { this.keys.delete(event.code); };

  clear = (): void => {
    this.keys.clear();
    this.touches.clear();
    document.querySelectorAll('[data-control].pressed').forEach(button => button.classList.remove('pressed'));
  };

  setBindings(bindings: KeyBindings): void {
    this.bindings = cloneBindings(bindings);
    this.clear();
  }

  bindTouch(root: HTMLElement): void {
    root.querySelectorAll<HTMLButtonElement>('[data-control]').forEach(button => {
      button.addEventListener('pointerdown', event => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.touches.set(event.pointerId, button.dataset.control!);
        button.classList.add('pressed');
      });
      const release = (event: PointerEvent) => {
        this.touches.delete(event.pointerId);
        button.classList.remove('pressed');
      };
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
      button.addEventListener('lostpointercapture', release);
    });
  }

  sample(): FlightInput {
    const controller = this.gamepad.sample(navigator.getGamepads?.() ?? [], this.onShortcut);
    const held = (action: KeyAction) => actionHeld(this.bindings, action, this.keys) || [...this.touches.values()].includes(action);
    const touchHeld = (name: string) => [...this.touches.values()].includes(name);
    if (!this.active) {
      return { thrust: 0, steer: 0, brake: false, boost: false, dock: false, strafe: 0, dash: false, quickTurn: false, tractor: false, repair: false };
    }
    const strafe = Number(this.keys.has('KeyX') || touchHeld('strafe_right')) - Number(this.keys.has('KeyZ') || touchHeld('strafe_left'));
    const roll = Number(this.keys.has('Period')) - Number(this.keys.has('Comma'));
    return {
      thrust: Number(held('thrust')) - Number(held('reverse')) || controller.thrust,
      steer: (Number(held('right')) - Number(held('left')) || controller.steer) * this.steeringSensitivity * (this.invertSteering ? -1 : 1),
      boost: held('boost') || controller.boost,
      brake: held('brake') || controller.brake,
      dock: held('dock') || controller.dock,
      strafe,
      roll,
      dash: this.keys.has('KeyV') || touchHeld('dash'),
      quickTurn: this.keys.has('KeyB'),
      tractor: this.keys.has('KeyG') || touchHeld('tractor'),
      repair: this.keys.has('KeyR') || touchHeld('repair'),
    };
  }
}
