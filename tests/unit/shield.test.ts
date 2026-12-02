import { expect, it } from 'vitest';
import { createFlight, IDLE_INPUT, stepFlight } from '../../src/game/model';
import { activateShield } from '../../src/game/shield';

it('spends reserve once, absorbs an impact, and keeps a cooldown after protection expires', () => {
  const state = createFlight('survey');
  expect(activateShield(state)).toBe(true);
  expect(state.fuel).toBe(75);
  expect(activateShield(state)).toBe(false);
  state.asteroids = [{ ...state.position, radius: 5, variant: 0, rotation: 0 }];
  expect(stepFlight(state, IDLE_INPUT, 1 / 60)).toContainEqual(expect.objectContaining({ type: 'impact', damage: 0 }));
  expect(state.hull).toBe(100);
  for (let i = 0; i < 180; i++) stepFlight(state, IDLE_INPUT, 1 / 60);
  expect(state.shieldTime).toBe(0);
  expect(activateShield(state)).toBe(false);
});

it('rejects activation while paused or without reserve', () => {
  const state = createFlight('deep');
  state.fuel = 24;
  expect(activateShield(state)).toBe(false);
  state.fuel = 100;
  state.phase = 'paused';
  expect(activateShield(state)).toBe(false);
});
