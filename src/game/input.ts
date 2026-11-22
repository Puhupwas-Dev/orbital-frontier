import type { FlightInput } from './model';
import { GamepadReader } from './gamepad';

const GAME_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyE']);

export class FlightControls {
  private keys = new Set<string>();
  private touches = new Map<number, string>();
  active = false;
  readonly gamepad = new GamepadReader();
  steeringSensitivity = 1;
  invertSteering = false;

  constructor(private onShortcut: (key: string) => void) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.clear);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear(); });
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.code !== 'Escape' && (event.target as HTMLElement).matches('input, select, textarea')) return;
    if (this.active && GAME_KEYS.has(event.code)) event.preventDefault();
    this.keys.add(event.code);
    if (!event.repeat && ['Escape', 'KeyM', 'KeyQ', 'KeyC', 'KeyF', 'KeyT', 'KeyP'].includes(event.code)) this.onShortcut(event.code);
  };

  private onKeyUp = (event: KeyboardEvent): void => { this.keys.delete(event.code); };

  clear = (): void => {
    this.keys.clear();
    this.touches.clear();
    document.querySelectorAll('[data-control].pressed').forEach(button => button.classList.remove('pressed'));
  };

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
    const held = (...names: string[]) => names.some(name => this.keys.has(name) || [...this.touches.values()].includes(name));
    if (!this.active) return { thrust: 0, steer: 0, brake: false, boost: false, dock: false };
    return {
      thrust: Number(held('KeyW', 'ArrowUp', 'thrust')) - Number(held('KeyS', 'ArrowDown', 'reverse')) || controller.thrust,
      steer: (Number(held('KeyD', 'ArrowRight', 'right')) - Number(held('KeyA', 'ArrowLeft', 'left')) || controller.steer) * this.steeringSensitivity * (this.invertSteering ? -1 : 1),
      boost: held('ShiftLeft', 'ShiftRight', 'boost') || controller.boost,
      brake: held('Space', 'brake') || controller.brake,
      dock: held('KeyE', 'dock') || controller.dock,
    };
  }
}
