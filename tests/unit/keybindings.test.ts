import { expect, it } from 'vitest';
import {
  BINDINGS_KEY, actionHeld, boundAction, defaultBindings, keyLabel,
  readBindings, rebindKey, saveBindings, validateBindings,
} from '../../src/game/keybindings';
import { createFlight } from '../../src/game/model';
import { TutorialGuide } from '../../src/game/tutorial';

it('keeps defaults playable and rejects duplicate or reserved controls', () => {
  const defaults = defaultBindings();
  expect(validateBindings(defaults)).toBe(true);
  expect(rebindKey(defaults, 'thrust', 'Escape').ok).toBe(false);
  expect(rebindKey(defaults, 'thrust', 'ControlLeft').ok).toBe(false);
  expect(rebindKey(defaults, 'thrust', 'KeyS')).toEqual({
    ok: false, message: 'S already controls reverse thrust. Choose another key.',
  });
  const duplicate = defaultBindings();
  duplicate.reverse = ['KeyW'];
  expect(validateBindings(duplicate)).toBe(false);
  expect(validateBindings({ ...defaults, unexpected: ['KeyZ'] })).toBe(false);
});

it('rebinds without mutating the old layout and persists the actual controls', () => {
  const original = defaultBindings();
  const change = rebindKey(original, 'thrust', 'KeyI');
  expect(change.ok).toBe(true);
  if (!change.ok) return;
  expect(original.thrust).toEqual(['KeyW', 'ArrowUp']);
  expect(boundAction(change.bindings, 'KeyI')).toBe('thrust');
  expect(boundAction(change.bindings, 'KeyW')).toBeUndefined();
  expect(actionHeld(change.bindings, 'thrust', new Set(['KeyI']))).toBe(true);
  let saved = '';
  expect(saveBindings(change.bindings, { setItem: (key, value) => {
    expect(key).toBe(BINDINGS_KEY);
    saved = value;
  } })).toBe(true);
  expect(readBindings({ getItem: () => saved })).toEqual(change.bindings);
  expect(saveBindings(change.bindings, { setItem: () => { throw new Error('full'); } })).toBe(false);
});

it('falls back when saved controls are invalid or browser storage is blocked', () => {
  expect(readBindings({ getItem: () => '{bad' })).toEqual(defaultBindings());
  expect(readBindings({ getItem: () => JSON.stringify({ thrust: ['KeyI'] }) })).toEqual(defaultBindings());
  expect(readBindings({ getItem: () => { throw new Error('blocked'); } })).toEqual(defaultBindings());
  expect(keyLabel('Numpad3')).toBe('Num 3');
  expect(keyLabel('ArrowLeft')).toBe('←');
});

it('teaches the selected thrust, steering, brake, signal and dock keys', () => {
  const bindings = defaultBindings();
  bindings.thrust = ['KeyI'];
  bindings.left = ['KeyJ'];
  bindings.right = ['KeyL'];
  bindings.brake = ['KeyB'];
  bindings.signal = ['KeyN'];
  bindings.dock = ['Enter'];
  const state = createFlight('practice');
  const guide = new TutorialGuide();
  expect(guide.update(state, bindings).instruction).toContain('Hold I');
  state.metrics.maxSpeed = 12;
  state.velocity.x = 12;
  expect(guide.update(state, bindings).instruction).toContain('J and L');
  state.heading = 0.5;
  expect(guide.update(state, bindings).instruction).toContain('hold B');
  state.velocity.x = 0;
  state.collected = 1;
  expect(guide.update(state, bindings).instruction).toContain('Use N');
  state.collected = state.mission.cores;
  expect(guide.update(state, bindings).instruction).toContain('press Enter');
});
