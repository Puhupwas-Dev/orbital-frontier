import { IDLE_INPUT, type FlightInput } from './model';

export type Controller = Pick<Gamepad, 'id' | 'index' | 'connected' | 'mapping' | 'axes' | 'buttons'>;

export function deadzone(value: number, threshold = 0.15): number {
  if (!Number.isFinite(value) || Math.abs(value) < threshold) return 0;
  return Math.sign(value) * Math.min(1, (Math.abs(value) - threshold) / (1 - threshold));
}

export class GamepadReader {
  label = 'Keyboard / touch';
  private previous = new Set<number>();
  private identity = '';

  sample(pads: readonly (Controller | null)[], shortcut: (key: string) => void): FlightInput {
    const pad = pads.find(candidate => candidate?.connected && candidate.mapping === 'standard');
    if (!pad) {
      this.previous.clear();
      this.identity = '';
      this.label = 'Keyboard / touch';
      return { ...IDLE_INPUT };
    }
    const identity = `${pad.index}:${pad.id}`;
    if (identity !== this.identity) this.previous.clear();
    this.identity = identity;
    this.label = 'Controller connected';
    const value = (index: number) => pad.buttons[index]?.value ?? 0;
    const held = (index: number) => pad.buttons[index]?.pressed ?? false;
    for (const [button, key] of [[9, 'Escape'], [2, 'KeyQ'], [3, 'KeyC']] as const) {
      if (held(button) && !this.previous.has(button)) shortcut(key);
    }
    this.previous = new Set(pad.buttons.flatMap((button, index) => button.pressed ? [index] : []));
    return {
      thrust: Math.max(0, Math.min(1, value(7))) - Math.max(0, Math.min(1, value(6))),
      steer: deadzone(pad.axes[0] ?? 0),
      boost: held(5),
      brake: held(1),
      dock: held(0),
    };
  }
}
