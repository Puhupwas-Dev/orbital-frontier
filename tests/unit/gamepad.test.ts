import { expect, it } from 'vitest';
import { deadzone, GamepadReader, type Controller } from '../../src/game/gamepad';

function controller(): Omit<Controller, 'buttons'> & { buttons: GamepadButton[] } {
  return {
    id: 'Test pad', index: 0, mapping: 'standard', connected: true, axes: [0.05],
    buttons: Array.from({ length: 16 }, () => ({ pressed: false, touched: false, value: 0 })),
  };
}

it('rejects stick drift and maps analog triggers without losing precision', () => {
  expect(deadzone(0.1)).toBe(0);
  expect(deadzone(-1)).toBe(-1);
  const reader = new GamepadReader();
  const pad = controller();
  pad.buttons[7] = { value: 0.6, pressed: true, touched: true };
  expect(reader.sample([pad], () => {}).thrust).toBe(0.6);
  expect(reader.sample([pad], () => {}).steer).toBe(0);
});

it('fires shortcuts once per press and clears flight input on disconnect', () => {
  const reader = new GamepadReader();
  const pad = controller();
  const keys: string[] = [];
  pad.buttons[9] = { value: 1, pressed: true, touched: true };
  reader.sample([pad], key => keys.push(key));
  reader.sample([pad], key => keys.push(key));
  expect(keys).toEqual(['Escape']);
  expect(reader.sample([], () => {}).thrust).toBe(0);
  expect(reader.label).toBe('Keyboard / touch');
});
